declare module "automusic" {
  export type Instrument = INSTRUMENT_NAMES
  export type Pitch = number | `${"A"|"B"|"C"|"D"|"E"|"F"|"G"}${""|"b"|"#"}${number}`
  export type Technique = "pick"|"bend"|"half-bend"|"double-bend"|"slide"|"hammer"|"fall"
  export type Phrase = readonly (readonly [number,Pitch,number,number?,Technique?])[]
  export type Variation = {
    transpose?: number, softer?: number, velocity?: number, roll?: number,
    change?: Record<number, {pitch?:Pitch, velocity?:number, offset?:number, length?:number, skip?:boolean}>,
    humanize?: {ms?:number,velocity?:number}
  }
  interface Position {
    at(offset:number): Position
    note(key:Pitch,length:number,velocity?:number,technique?:Technique):void
    chord(keys:readonly Pitch[],length:number,options?:Variation):void
    phrase(rows:Phrase,options?:Variation):void
    pedal(down:boolean):void
    expression(value:number):void
    cc(controller:number,value:number):void
  }
  interface Part {
    bar(number:number):Position
    beat(beat:number):Position
    ride(seconds:number,db:number):void
  }
  export function pitch(value:Pitch):number
  export function song(title:string,settings:{
    bpm:number,bars:number,seed?:number,meter?:[number,number],length?:number,
    room?:number,reverb?:string,mix?:"natural"|"rock",master?:number,
    ride?:number[][],compressor?:boolean,drive?:number
  }):{
    part(name:string,instrument:Instrument,settings?:{pan?:number,gain?:number,[key:string]:unknown}):Part
    tempo(bar:number,bpm:number):void
    section(bar:number,name:string):void
  }
  export function performance(settings:Record<string,unknown>):{
    part(options:Record<string,unknown>):(beat:number,pitch:Pitch,length:number,velocity:number,technique?:string)=>void
  }
}
