#include <cstdint>
#include <cstdio>
#include <cmath>
int main() {
    const size_t n=168000;
    double ang=0.25L*3.141592653589793238462643383279502884197L/n;
    for (size_t i=0;i<512+165;i++){
      size_t x=(i<512 ? i : (i-512)*512)*8;
      double sign=1;
      if (x>=2*n) { x=4*n-x; sign=-1; }
      double a=(x<n?x:2*n-x)*ang, c=std::cos(a),s=std::sin(a);
      printf("    {%a, %a},\n",sign*(x<n?c:s),x<n?s:c);
    }
}
