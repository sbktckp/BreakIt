const HEAD = "#include <bits/stdc++.h>\nusing namespace std;\n";

export const examples = [
  {
    name: "Max subarray",
    format: "int n 1 100000\narray a n -1000000000 1000000000",
    reference: `${HEAD}int main(){
  int n; cin>>n; long long best=LLONG_MIN, cur=0, x;
  for(int i=0;i<n;i++){ cin>>x; cur=max(x,cur+x); best=max(best,cur); }
  cout<<best<<endl;
}`,
    code: `${HEAD}int main(){
  int n; cin>>n; long long best=0, cur=0, x;
  for(int i=0;i<n;i++){ cin>>x; cur=max(0LL,cur+x); best=max(best,cur); }
  cout<<best<<endl;
}`,
  },
  {
    name: "Sum overflow",
    format: "int n 1 100000\narray a n 1 1000000000",
    reference: `${HEAD}int main(){
  int n; cin>>n; long long sum=0, x;
  for(int i=0;i<n;i++){ cin>>x; sum+=x; }
  cout<<sum<<endl;
}`,
    code: `${HEAD}int main(){
  int n; cin>>n; int sum=0, x;
  for(int i=0;i<n;i++){ cin>>x; sum+=x; }
  cout<<sum<<endl;
}`,
  },
  {
    name: "Second largest",
    format: "int n 2 100000\narray a n -1000000000 1000000000",
    reference: `${HEAD}int main(){
  int n; cin>>n; vector<int> a(n);
  for(auto &v:a) cin>>v;
  sort(a.rbegin(),a.rend());
  cout<<a[1]<<endl;
}`,
    code: `${HEAD}int main(){
  int n; cin>>n; int first=INT_MIN, second=INT_MIN, x;
  for(int i=0;i<n;i++){
    cin>>x;
    if(x>first){ second=first; first=x; }
    else if(x>second && x!=first) second=x;
  }
  cout<<second<<endl;
}`,
  },
];
