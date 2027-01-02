#include "stage-paint.h"
#include <stdlib.h>
#include <math.h>
#include <string.h>
static WGPUDevice device;
static WGPUQueue queue;
static WGPUStringView sv(const char *s) { return (WGPUStringView){s,strlen(s)}; }
static WGPUBuffer buffer(uint64_t n,WGPUBufferUsage use,const void *data) {
    WGPUBufferDescriptor d=WGPU_BUFFER_DESCRIPTOR_INIT;
    d.size=n; d.usage=use|WGPUBufferUsage_CopyDst;
    WGPUBuffer b=wgpuDeviceCreateBuffer(device,&d);
    if (b && data) wgpuQueueWriteBuffer(queue,b,0,data,n);
    return b;
}
static void resize(uint32_t w,uint32_t h,WGPUTexture *t,WGPUTextureView *v) {
    if (*v) wgpuTextureViewRelease(*v);
    if (*t) wgpuTextureRelease(*t);
    WGPUTextureDescriptor d=WGPU_TEXTURE_DESCRIPTOR_INIT;
    d.dimension=WGPUTextureDimension_2D; d.size=(WGPUExtent3D){w,h,1};
    d.format=WGPUTextureFormat_RGBA16Float;
    d.usage=WGPUTextureUsage_RenderAttachment|WGPUTextureUsage_TextureBinding;
    *t=wgpuDeviceCreateTexture(device,&d);
    *v=wgpuTextureCreateView(*t,NULL);
}
typedef struct { const float *data; size_t count; } ScoreData;

// Draw filaments into a floating point target. Resolve overlapping highlights
// before adding the ground, so bright chords retain their individual colours.
static const char weave_source[] = {
#embed "strands.wgsl" suffix(,)
0 };

static WGPURenderPipeline weave_pipe(WGPUShaderModule shader, int finish) {
    WGPUBlendState blend = WGPU_BLEND_STATE_INIT;
    blend.color.srcFactor = blend.color.dstFactor = WGPUBlendFactor_One;
    // The playhead glow sits on top of the resolved WebGL colours.
    blend.alpha.srcFactor = blend.alpha.dstFactor = WGPUBlendFactor_One;

    WGPUColorTargetState ct = WGPU_COLOR_TARGET_STATE_INIT;
    ct.format = finish ? WGPUTextureFormat_RGBA8Unorm : WGPUTextureFormat_RGBA16Float;
    ct.blend = finish ? NULL : &blend;
    WGPUFragmentState fs = WGPU_FRAGMENT_STATE_INIT;
    fs.module = shader; fs.entryPoint = sv(finish ? "resolve" : "shade");
    WGPUColorTargetState targets[] = {ct,ct};
    fs.targetCount = finish ? 1 : 2; fs.targets = targets;
    WGPURenderPipelineDescriptor desc = WGPU_RENDER_PIPELINE_DESCRIPTOR_INIT;
    desc.vertex.module = shader; desc.vertex.entryPoint = sv(finish ? "screen" : "vertex");
    desc.fragment = &fs;
    desc.primitive.topology = WGPUPrimitiveTopology_TriangleStrip;
    return wgpuDeviceCreateRenderPipeline(device,&desc);
}

// Continue the two Park-Miller sequences after the 76 fibres. Expanding
// only the visible notes keeps long pieces out of the upload buffer.
typedef struct { float note, u, offset, radius, speed, phase, alpha; } Mote;

static double sample_mote(uint64_t *state) {
    *state = *state * 16807 % 2147483647;
    return *state / 2147483647.0;
}
static uint64_t skip_motes(uint64_t seed, unsigned n) {
    for (uint64_t factor = 16807; n; n >>= 1, factor = factor * factor % 2147483647)
        if (n & 1) seed = seed * factor % 2147483647;
    return seed;
}
static WGPUBuffer dust_buffer(const float *data, unsigned notes, unsigned stride, unsigned *count) {
    size_t total = 0;
    for (unsigned i=0; i<notes; ++i) {
        if (!(data[i*stride+11]>=0 && data[i*stride+11]<=4000000)) return NULL;
        total += (unsigned)data[i*stride+11];
        if (total > (128u<<20)/sizeof(Mote)) return NULL;
    }
    *count = total;
    if (!total) return buffer(sizeof(Mote),WGPUBufferUsage_Storage,NULL);
    Mote *dust = malloc(total*sizeof(Mote));
    if (!dust) return NULL;
    size_t index = 0;
    for (unsigned i=0; i<notes; ++i) {
        const float *note = data+i*stride;
        uint64_t seed = (uint64_t)note[16+76*5];
        uint64_t shape = skip_motes(seed,76*3), motion = skip_motes(seed+29131,2+76*2);
        for (unsigned j=0; j<(unsigned)note[11]; ++j) {
            double u = sample_mote(&shape);
            double a = sample_mote(&shape)-.5;
            double b = sample_mote(&shape);
            double speed = sample_mote(&motion);
            double phase = sample_mote(&motion);
            dust[index++] = (Mote){i,u,a*a*a*21*(.24+sin(3.141592653589793*u)),
                .16+b*b*b*b*b*1.22,speed,phase,sample_mote(&shape)*.78*note[3]};
        }
    }
    WGPUBuffer b = buffer(total*sizeof(Mote),WGPUBufferUsage_Storage,dust);
    free(dust);
    return b;
}
// Dust is fixed in note space. Rebuild it only when notes enter or
// leave the frame, or an edit changes an input to the particle generator.
// The last two sets stay: a film is drawn at two places in turn.
typedef struct { float seed, strength, count; } DustKey;
typedef struct { WGPUBuffer buffer; DustKey *keys; unsigned notes, particles; } Dust;
static WGPUBuffer visible_dust(const float *data,unsigned notes,unsigned stride,unsigned *count) {
    static Dust sets[2];
    static unsigned recent;
    for (unsigned k=0;k<2;++k) {
        Dust *d=&sets[(recent+k)%2];
        int same = d->buffer && d->notes == notes;
        for (unsigned i=0; same && i<notes; ++i) {
            const float *note=data+i*stride;
            same=d->keys[i].seed==note[stride-4] && d->keys[i].strength==note[3] && d->keys[i].count==note[11];
        }
        if (same) { recent=(recent+k)%2; *count=d->particles; return d->buffer; }
    }
    Dust next={NULL,notes ? malloc(notes*sizeof(DustKey)) : NULL,notes,0};
    if (notes && !next.keys) return NULL;
    for (unsigned i=0;i<notes;++i) {
        const float *note=data+i*stride;
        next.keys[i]=(DustKey){note[stride-4],note[3],note[11]};
    }
    next.buffer=dust_buffer(data,notes,stride,&next.particles);
    if (!next.buffer) { free(next.keys); return NULL; }
    recent=1-recent;
    if (sets[recent].buffer) wgpuBufferRelease(sets[recent].buffer);
    free(sets[recent].keys);
    sets[recent]=next;
    *count=next.particles;
    return next.buffer;
}
static WGPURenderPassEncoder layers(WGPUCommandEncoder e,WGPUTextureView field,WGPUTextureView glow) {
    WGPURenderPassColorAttachment ca[2] = {WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT,WGPU_RENDER_PASS_COLOR_ATTACHMENT_INIT};
    ca[0].view=field; ca[1].view=glow;
    for (unsigned i=0;i<2;i++) { ca[i].loadOp=WGPULoadOp_Clear; ca[i].storeOp=WGPUStoreOp_Store; }
    WGPURenderPassDescriptor d=WGPU_RENDER_PASS_DESCRIPTOR_INIT;
    d.colorAttachmentCount=glow?2:1; d.colorAttachments=ca;
    return wgpuCommandEncoderBeginRenderPass(e,&d);
}

static int record(WGPUDevice dev,WGPUQueue q,WGPUCommandEncoder e,WGPUTextureView out,uint32_t w,uint32_t h,void *ctx) {
    const ScoreData *args=ctx;
    const float *data=args->data; size_t count=args->count;
    device=dev; queue=q;
    static WGPURenderPipeline pipe, resolve;
    static WGPUTexture field,glow;
    static WGPUTextureView view,halo;
    static uint32_t width,height;
    // WGSL Score header and one Note followed by the 76 fixed fibre records.
    enum { header = 12, stride = 16 + 76 * 5 + 4 };
    if (count < header || (count-header)%stride || count>(128u<<20)/4) return 0;
    if (!pipe) {
        WGPUShaderSourceWGSL src=WGPU_SHADER_SOURCE_WGSL_INIT;
        src.code=sv(weave_source);
        WGPUShaderModuleDescriptor md=WGPU_SHADER_MODULE_DESCRIPTOR_INIT;
        md.nextInChain=&src.chain;
        WGPUShaderModule m=wgpuDeviceCreateShaderModule(dev,&md);
        pipe = weave_pipe(m,0); resolve = weave_pipe(m,1);
        wgpuShaderModuleRelease(m);
    }
    if (!pipe || !resolve) return 0;
    if (width!=w || height!=h) {
        resize(w,h,&field,&view); resize(w,h,&glow,&halo);
        width=w; height=h;
    }
    unsigned notes = (count-header)/stride, motes = 0;
    WGPUBuffer dust = visible_dust(data+header,notes,stride,&motes);
    if (!dust) return 0;
    // A runtime-sized WGSL array needs room for one element even in a rest.
    WGPUBuffer b = buffer((count==header ? header+stride : count)*4,WGPUBufferUsage_Storage,NULL);
    wgpuQueueWriteBuffer(queue,b,0,data,count*4);

    for (int finish=0;finish<2;finish++) {
        WGPURenderPipeline draw = finish ? resolve : pipe;
        WGPUBindGroupLayout layout = wgpuRenderPipelineGetBindGroupLayout(draw,0);
        WGPUBindGroupEntry entries[3]={WGPU_BIND_GROUP_ENTRY_INIT,WGPU_BIND_GROUP_ENTRY_INIT,WGPU_BIND_GROUP_ENTRY_INIT};
        entries[0].buffer=b;
        if (finish) {
            entries[1].binding=1; entries[1].textureView=view;
            entries[2].binding=2; entries[2].textureView=halo;
        } else { entries[1].binding=3; entries[1].buffer=dust; }
        WGPUBindGroupDescriptor gd=WGPU_BIND_GROUP_DESCRIPTOR_INIT;
        gd.layout=layout; gd.entries=entries; gd.entryCount=finish?3:2;
        WGPUBindGroup g=wgpuDeviceCreateBindGroup(device,&gd);
        WGPURenderPassEncoder p=finish ? layers(e,out,NULL) : layers(e,view,halo);
        wgpuRenderPassEncoderSetPipeline(p,draw);
        wgpuRenderPassEncoderSetBindGroup(p,0,g,0,NULL);
        if (finish) {
            wgpuRenderPassEncoderDraw(p,4,1,0,0);
        } else if (notes) {
            wgpuRenderPassEncoderDraw(p,98,77*notes,0,1);
            wgpuRenderPassEncoderDraw(p,4,2*notes+2*motes,0,1+77*notes);
        }
        wgpuRenderPassEncoderEnd(p); wgpuRenderPassEncoderRelease(p);
        wgpuBindGroupLayoutRelease(layout);
        wgpuBindGroupRelease(g);
    }
    wgpuBufferRelease(b);
    return 1;
}

int32_t stage_ribbons(const float *data,size_t count,uint32_t w,uint32_t h) {
    ScoreData args={data,count};
    return stage_paint(w,h,record,&args);
}
