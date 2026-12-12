// Demo problems. Each has a reference solution, wrong solutions with the
// misconception they model, targeted generators, a constraint validator,
// shrink moves and a brute-force oracle used by the tests.
import { int, isInt, list } from "./random";
import { dropItems, shrinkValues, smaller } from "./shrink";
import type { Problem } from "./types";

type Random = () => number;
export type ArrayData = { a: number[] };
export type CoinData = { coins: number[]; amount: number };
export type IntervalData = { iv: [number, number][] };

const HEAD = '#include <bits/stdc++.h>\nusing namespace std;\n';

// ---------- array problems (also used by custom mode) ----------
export function arrayProblem({ maxN, lo, hi }: { maxN: number; lo: number; hi: number }) {
  const bigN = Math.min(maxN, 200000);
  const small = Math.min(maxN, 8);
  return {
    serialize: (d: ArrayData) => `${d.a.length}\n${d.a.join(' ')}\n`,
    validate: (d: ArrayData) => d.a.length >= 1 && d.a.length <= maxN && d.a.every((v) => isInt(v, lo, hi)),
    strategies: [
      { name: 'Random small', why: 'General logic errors', gen: (r: Random) => ({ a: list(r, int(r, 1, small), Math.max(lo, -10), Math.min(hi, 10)) }) },
      { name: 'Single element', why: 'Loops that skip the first or last item', gen: (r: Random) => ({ a: [int(r, lo, hi)] }) },
      { name: 'All negative', why: 'Assuming the answer is never below zero', gen: (r: Random) => ({ a: list(r, int(r, 1, small), lo, Math.max(lo, Math.min(-1, hi))) }) },
      { name: 'Extreme values', why: '32-bit integer overflow', gen: (r: Random) => ({ a: list(r, int(r, Math.min(3, maxN), small), Math.max(lo, hi - 5), hi) }) },
      { name: 'Max size', why: 'Too-slow (quadratic) approaches', gen: (r: Random) => ({ a: list(r, bigN, lo, hi) }), stress: true },
    ],
    *shrink(d: ArrayData) {
      for (const a of dropItems(d.a, 1)) yield { a };
      for (const a of shrinkValues(d.a, lo)) yield { a };
    },
  };
}

export const maxSubarray: Problem<ArrayData> = {
  id: 'max-subarray',
  title: 'Maximum Subarray Sum',
  statement: 'Given n integers, print the largest sum of a non-empty contiguous subarray.',
  constraints: '1 ≤ n ≤ 200000, |a[i]| ≤ 1000000000',
  ...arrayProblem({ maxN: 200000, lo: -1000000000, hi: 1000000000 }),
  sample: { a: [-2, 1, -3, 4, -1, 2, 1, -5, 4] },
  reference: HEAD + `int main(){int n;cin>>n;long long best=LLONG_MIN,cur=0,x;for(int i=0;i<n;i++){cin>>x;cur=max(x,cur+x);best=max(best,cur);}cout<<best<<endl;}`,
  mutants: [
    { name: 'Starts best at 0', misconception: 'Assumes the answer is never negative, so all-negative arrays print 0.',
      code: HEAD + `int main(){int n;cin>>n;long long best=0,cur=0,x;for(int i=0;i<n;i++){cin>>x;cur=max(0LL,cur+x);best=max(best,cur);}cout<<best<<endl;}` },
    { name: '32-bit overflow', misconception: 'Uses int for sums that can reach 2×10^14.',
      code: HEAD + `int main(){int n;cin>>n;int best=INT_MIN,cur=0,x;for(int i=0;i<n;i++){cin>>x;cur=max(x,(int)((unsigned)cur+(unsigned)x));best=max(best,cur);}cout<<best<<endl;}` },
    { name: 'Quadratic brute force', misconception: 'Tries every subarray, which is too slow for n = 200000.',
      code: HEAD + `int main(){int n;cin>>n;vector<long long>a(n);for(auto&v:a)cin>>v;long long best=LLONG_MIN;for(int i=0;i<n;i++){long long s=0;for(int j=i;j<n;j++){s+=a[j];if(s>best)best=s;}}cout<<best<<endl;}` },
    { name: 'Total or max element', misconception: 'Assumes the best segment is either one element or the whole array.',
      code: HEAD + `int main(){int n;cin>>n;long long s=0,m=LLONG_MIN,x;for(int i=0;i<n;i++){cin>>x;s+=x;m=max(m,x);}cout<<max(s,m)<<endl;}` },
  ],
  oracle: ({ a }) => {
    let best = -Infinity;
    for (let i = 0; i < a.length; i++) for (let j = i, s = 0; j < a.length; j++) best = Math.max(best, (s += a[j]));
    return String(best);
  },
};

export const coinChange: Problem<CoinData> = {
  id: 'coin-change',
  title: 'Minimum Coins',
  statement: 'Given coin values (unlimited supply) and an amount, print the fewest coins that make the amount, or -1.',
  constraints: '1 ≤ n ≤ 20, 1 ≤ coin ≤ 10000, 0 ≤ amount ≤ 10000',
  serialize: (d) => `${d.coins.length} ${d.amount}\n${d.coins.join(' ')}\n`,
  validate: (d) => d.coins.length >= 1 && d.coins.length <= 20 && d.coins.every((c) => isInt(c, 1, 10000)) && isInt(d.amount, 0, 10000),
  sample: { coins: [1, 2, 5], amount: 11 },
  strategies: [
    { name: 'Random small', why: 'General logic errors', gen: (r) => ({ coins: list(r, int(r, 1, 4), 1, 12), amount: int(r, 1, 30) }) },
    { name: 'Greedy trap', why: 'Assuming the largest coin is always right', gen: (r) => { const k = int(r, 3, 9); return { coins: [1, k, k + 1], amount: 2 * k }; } },
    { name: 'Unreachable', why: 'Forgetting to print -1', gen: (r) => ({ coins: [2 * int(r, 1, 6), 2 * int(r, 7, 12)], amount: 2 * int(r, 1, 20) + 1 }) },
    { name: 'Zero amount', why: 'Boundary condition', gen: (r) => ({ coins: list(r, 3, 1, 9), amount: 0 }) },
    { name: 'Max size', why: 'Exponential recursion', gen: (r) => ({ coins: [1].concat(list(r, 19, 2, 50)), amount: 10000 }), stress: true },
  ],
  *shrink(d) {
    for (const coins of dropItems(d.coins, 1)) yield { coins, amount: d.amount };
    for (const amount of smaller(d.amount, 0)) yield { coins: d.coins, amount };
    for (const coins of shrinkValues(d.coins, 1)) yield { coins, amount: d.amount };
  },
  reference: HEAD + `int main(){int n,A;cin>>n>>A;vector<int>c(n),d(A+1,1000000);for(auto&v:c)cin>>v;d[0]=0;for(int i=1;i<=A;i++)for(int v:c)if(v<=i)d[i]=min(d[i],d[i-v]+1);cout<<(d[A]>=1000000?-1:d[A])<<endl;}`,
  mutants: [
    { name: 'Greedy by largest coin', misconception: 'Assumes taking the largest coin first is always optimal.',
      code: HEAD + `int main(){int n,A;cin>>n>>A;vector<int>c(n);for(auto&v:c)cin>>v;sort(c.rbegin(),c.rend());int k=0;for(int v:c){k+=A/v;A%=v;}cout<<(A?-1:k)<<endl;}` },
    { name: 'Never prints -1', misconception: 'Assumes every amount can be made, so the internal infinity leaks out.',
      code: HEAD + `int main(){int n,A;cin>>n>>A;vector<int>c(n),d(A+1,1000000);for(auto&v:c)cin>>v;d[0]=0;for(int i=1;i<=A;i++)for(int v:c)if(v<=i)d[i]=min(d[i],d[i-v]+1);cout<<d[A]<<endl;}` },
    { name: 'Recursion without memo', misconception: 'Explores every combination, which takes exponential time.',
      code: HEAD + `vector<int>c;int f(int a){if(a==0)return 0;int b=1000000;for(int v:c)if(v<=a)b=min(b,f(a-v)+1);return b;}int main(){int n,A;cin>>n>>A;c.resize(n);for(auto&v:c)cin>>v;int r=f(A);cout<<(r>=1000000?-1:r)<<endl;}` },
  ],
  oracle: ({ coins, amount }) => {
    let frontier = [0];
    const seen = new Set(frontier);
    for (let k = 0; frontier.length; k++) {
      if (frontier.includes(amount)) return String(k);
      const next = [];
      for (const s of frontier) for (const c of coins) if (s + c <= amount && !seen.has(s + c)) { seen.add(s + c); next.push(s + c); }
      frontier = next;
    }
    return '-1';
  },
};

const pair = (r: Random, maxL: number, maxLen: number): [number, number] => {
  const l = int(r, 0, maxL);
  return [l, l + int(r, 1, maxLen)];
};
const intervalRead = `int n;cin>>n;vector<pair<int,int>>v(n);for(auto&p:v)cin>>p.first>>p.second;`;
const greedyBy = (cmp: string, fits: string) => HEAD + `int main(){${intervalRead}sort(v.begin(),v.end(),[](const pair<int,int>&a,const pair<int,int>&b){return ${cmp};});vector<pair<int,int>>t;for(auto&p:v){bool ok=true;if(!t.empty()){auto&q=t.back();ok=p.first ${fits} q.second;}if(ok)t.push_back(p);}cout<<t.size()<<endl;}`;

export const intervals: Problem<IntervalData> = {
  id: 'intervals',
  title: 'Activity Selection',
  statement: 'Given n intervals [l, r), print the most intervals you can pick with no overlap. Touching ends are allowed.',
  constraints: '1 ≤ n ≤ 200000, 0 ≤ l < r ≤ 1000000000',
  serialize: (d) => `${d.iv.length}\n${d.iv.map((p) => p.join(' ')).join('\n')}\n`,
  validate: (d) => d.iv.length >= 1 && d.iv.length <= 200000 && d.iv.every(([l, r]) => isInt(l, 0, 1e9) && isInt(r, 0, 1e9) && l < r),
  sample: { iv: [[1, 3], [2, 4], [3, 5]] },
  strategies: [
    { name: 'Random small', why: 'General logic errors', gen: (r) => ({ iv: Array.from({ length: int(r, 2, 7) }, () => pair(r, 15, 8)) }) },
    { name: 'Long early interval', why: 'Sorting by start time', gen: (r) => ({ iv: [[0, 100] as [number, number]].concat(Array.from({ length: int(r, 2, 5) }, (_, i): [number, number] => [10 * i + 1, 10 * i + 5])) }) },
    { name: 'Touching ends', why: 'Using > where >= is needed', gen: (r) => { const s = int(r, 1, 5); return { iv: Array.from({ length: int(r, 2, 6) }, (_, i): [number, number] => [i * s, (i + 1) * s]) }; } },
    { name: 'Single interval', why: 'Boundary condition', gen: (r) => ({ iv: [pair(r, 100, 100)] }) },
    { name: 'Max size', why: 'Quadratic approaches', gen: (r) => ({ iv: Array.from({ length: 200000 }, (_, i): [number, number] => [i, i + 1 + int(r, 0, 3)]) }), stress: true },
  ],
  *shrink(d) {
    for (const iv of dropItems(d.iv, 1)) yield { iv };
    for (let i = 0; i < d.iv.length; i++) {
      for (let j = 0; j < 2; j++) {
        for (const c of smaller(d.iv[i][j], 0)) { const iv = d.iv.map((p): [number, number] => [p[0], p[1]]); iv[i][j] = c; yield { iv }; }
      }
    }
  },
  reference: greedyBy('a.second<b.second', '>='),
  mutants: [
    { name: 'Sorts by start', misconception: 'Assumes the earliest start is the best choice.', code: greedyBy('a.first<b.first', '>=') },
    { name: 'Picks shortest first', misconception: 'Assumes shorter intervals always leave more room (and only checks the last pick).',
      code: greedyBy('a.second-a.first<b.second-b.first', '>=') },
    { name: 'Strict overlap check', misconception: 'Treats touching intervals as overlapping (> instead of >=).', code: greedyBy('a.second<b.second', '>') },
  ],
  oracle: ({ iv }) => {
    let best = 0;
    for (let m = 1; m < 1 << iv.length; m++) {
      const s = iv.filter((_, i) => (m >> i) & 1).sort((a, b) => a[1] - b[1]);
      if (s.every((p, i) => !i || p[0] >= s[i - 1][1])) best = Math.max(best, s.length);
    }
    return String(best);
  },
};

export const problems = [maxSubarray, coinChange, intervals] as const;
