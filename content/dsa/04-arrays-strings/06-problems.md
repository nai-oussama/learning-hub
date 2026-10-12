---
title: Problem Set: Arrays & Strings
minutes: 120
---

Every problem here falls to one of this module's patterns: **two pointers**, **sliding window** or **prefix sums**. Before coding, decide which one and why.

:::easy Best Time to Buy and Sell Stock
*Like LeetCode 121.*

`prices[i]` is a stock's price on day `i`. Choose one day to buy and a **later** day to sell. Return the maximum profit, or `0` if no profit is possible.

**Example:** `[7, 1, 5, 3, 6, 4]` → `5` (buy at 1, sell at 6)

```playground Best Time to Buy and Sell Stock
def max_profit(prices):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ([7, 1, 5, 3, 6, 4], 5),
    ([7, 6, 4, 3, 1], 0),
    ([2, 4, 1], 2),
    ([1], 0),
    ([3, 3, 5, 0, 0, 3, 1, 4], 4),
]
for prices, want in tests:
    got = max_profit(list(prices))
    print("✅" if got == want else "❌", f"max_profit({prices}) = {got}, expected {want}")
```



```judge
{"py":"max_profit","params":[["prices","int[]"]],"returns":"int","cases":[{"args":[[7,1,5,3,6,4]],"expected":"5","label":"prices=[7,1,5,3,6,4]"},{"args":[[7,6,4,3,1]],"expected":"0","label":"prices=[7,6,4,3,1]"},{"args":[[2,4,1]],"expected":"2","label":"prices=[2,4,1]"},{"args":[[1]],"expected":"0","label":"prices=[1]"},{"args":[[3,3,5,0,0,3,1,4]],"expected":"4","label":"prices=[3,3,5,0,0,3,1,4]"}]}
```
- [ ] I solved it

:::hint
If you sell on day `i`, the best day to have bought is the **cheapest day before `i`**. Track the minimum price seen so far as you scan.
:::

:::solution
One pass: keep the lowest price so far, and at each day compute the profit of selling today. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def max_profit(prices):
    lowest, best = float("inf"), 0
    for p in prices:
        lowest = min(lowest, p)
        best = max(best, p - lowest)
    return best
```
```c
int max_profit(const int *prices, int n) {
    int lowest = prices[0], best = 0;
    for (int i = 1; i < n; i++) {
        if (prices[i] < lowest) lowest = prices[i];
        else if (prices[i] - lowest > best) best = prices[i] - lowest;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <climits>
#include <vector>
using namespace std;

int maxProfit(const vector<int>& prices) {
    int lowest = INT_MAX, best = 0;
    for (int p : prices) {
        lowest = min(lowest, p);
        best = max(best, p - lowest);
    }
    return best;
}
```
```java
class Solution {
    static int maxProfit(int[] prices) {
        int lowest = Integer.MAX_VALUE, best = 0;
        for (int p : prices) {
            lowest = Math.min(lowest, p);
            best = Math.max(best, p - lowest);
        }
        return best;
    }
}
```
```javascript
function maxProfit(prices) {
  let lowest = Infinity, best = 0;
  for (const p of prices) {
    lowest = Math.min(lowest, p);
    best = Math.max(best, p - lowest);
  }
  return best;
}
```
:::
:::
:::

:::easy Move Zeroes
*Like LeetCode 283.*

Move every `0` in `nums` to the end **in place**, keeping the order of the non-zero elements.

**Example:** `[0, 1, 0, 3, 12]` → `[1, 3, 12, 0, 0]`

```playground Move Zeroes
def move_zeroes(nums):
    # Modify nums in place. Write your solution here
    pass

# ---- tests ----
tests = [
    ([0, 1, 0, 3, 12], [1, 3, 12, 0, 0]),
    ([0], [0]),
    ([1, 2, 3], [1, 2, 3]),
    ([0, 0, 1], [1, 0, 0]),
    ([4, 0, 5, 0, 0, 6], [4, 5, 6, 0, 0, 0]),
]
for nums, want in tests:
    got = list(nums)
    move_zeroes(got)
    print("✅" if got == want else "❌", f"move_zeroes({nums}) -> {got}, expected {want}")
```



```judge
{"py":"move_zeroes","params":[["nums","int[]"]],"returns":"void","inplace":0,"cases":[{"args":[[0,1,0,3,12]],"expected":"[1,3,12,0,0]","label":"nums=[0,1,0,3,12]"},{"args":[[0]],"expected":"[0]","label":"nums=[0]"},{"args":[[1,2,3]],"expected":"[1,2,3]","label":"nums=[1,2,3]"},{"args":[[0,0,1]],"expected":"[1,0,0]","label":"nums=[0,0,1]"},{"args":[[4,0,5,0,0,6]],"expected":"[4,5,6,0,0,0]","label":"nums=[4,0,5,0,0,6]"}]}
```
- [ ] I solved it

:::hint
Read/write pointers: copy each non-zero element to position `write`, then fill everything after `write` with zeros. Or swap as you go.
:::

:::solution
Scan with `read`; every non-zero value is swapped into position `write`, which then advances. Zeros naturally collect behind. **Time** $O(n)$, **space** $O(1)$, and the relative order of non-zero values is preserved.

:::code
```python
def move_zeroes(nums):
    write = 0
    for read in range(len(nums)):
        if nums[read] != 0:
            nums[write], nums[read] = nums[read], nums[write]
            write += 1
```
```c
void move_zeroes(int *nums, int n) {
    int write = 0;
    for (int read = 0; read < n; read++) {
        if (nums[read] != 0) {
            int t = nums[write];
            nums[write++] = nums[read];
            nums[read] = t;
        }
    }
}
```
```cpp
#include <utility>
#include <vector>
using namespace std;

void moveZeroes(vector<int>& nums) {
    int write = 0;
    for (size_t read = 0; read < nums.size(); read++)
        if (nums[read] != 0) swap(nums[write++], nums[read]);
}
```
```java
class Solution {
    static void moveZeroes(int[] nums) {
        int write = 0;
        for (int read = 0; read < nums.length; read++) {
            if (nums[read] != 0) {
                int t = nums[write];
                nums[write++] = nums[read];
                nums[read] = t;
            }
        }
    }
}
```
```javascript
function moveZeroes(nums) {
  let write = 0;
  for (let read = 0; read < nums.length; read++) {
    if (nums[read] !== 0) {
      [nums[write], nums[read]] = [nums[read], nums[write]];
      write++;
    }
  }
}
```
:::
:::
:::

:::medium Container With Most Water
*Like LeetCode 11.*

`height[i]` is the height of a vertical line at position `i`. Choose two lines that, together with the x-axis, hold the most water. The water held by lines `i < j` is `min(height[i], height[j]) × (j - i)`. Return the maximum.

**Example:** `[1, 8, 6, 2, 5, 4, 8, 3, 7]` → `49` (lines at index 1 and 8: min(8, 7) × 7)

```playground Container With Most Water
def max_area(height):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(3)
big = [random.randint(0, 10_000) for _ in range(100_000)]
tests = [
    ([1, 8, 6, 2, 5, 4, 8, 3, 7], 49),
    ([1, 1], 1),
    ([4, 3, 2, 1, 4], 16),
    ([1, 2, 1], 2),
]
for h, want in tests:
    got = max_area(list(h))
    print("✅" if got == want else "❌", f"max_area({h}) = {got}, expected {want}")
got = max_area(big)
print("✅" if isinstance(got, int) and got > 0 else "❌", f"100,000 lines handled: {got}")
```



```judge
{"py":"max_area","params":[["height","int[]"]],"returns":"int","cases":[{"args":[[1,8,6,2,5,4,8,3,7]],"expected":"49","label":"height=[1,8,6,2,5,4,8,3,7]"},{"args":[[1,1]],"expected":"1","label":"height=[1,1]"},{"args":[[4,3,2,1,4]],"expected":"16","label":"height=[4,3,2,1,4]"},{"args":[[1,2,1]],"expected":"2","label":"height=[1,2,1]"},{"args":[[3867,4969,1690,6489,7845,2539,1476,1089,324,6579,9001,4741,964,3636,8525,8792,5902,4533,2828,1739,4288,3512,420,4264,4452,3169,2700,5076,4745,6101,1420,9926,5528,6355,8289,4077,2912,4052,7759,4587,1463,8972,4919,118,4783,9377,5107,8329,3196,6782,6942,9812,4721,7062,7395,2643,3821,4998,4254,708,1328,758,7580,4594,8501,8759,7720,5617,2376,3204,1088,6763,3320,7227,4526,3009,5829,7142,9646,5253,9150,3255,5300,1654,1009,3749,4546,9538,3889,2001,5424,2908,4766,7520,420,701,5850,1353,4680,5359,297,5288,4734,5270,2505,6724,1273,4807,3136,7276,4784,2235,4096,6252,9810,2603,5428,9389,153,5952,733,7451,2778,5983,5942,4756,9362,1590,7197,3395,6946,3406,1861,972,1019,905,2763,9757,2451,9937,669,8949,8039,9546,4080,5266,582,2003,8671,4798,6706,3281,7827,3305,3962,7189,6727,8059,604,3589,6901,7266,4072,7009,3534,8168,3075,518,603,4167,4151,3971,8612,3408,3792,6834,4287,2321,5325,840,5153,9262,1914,9334,6602,663,8098,6348,1522,7046,3455,9376,2710,5514,4853,7720,5161,6881,8651,3526,4395,5546,6425,8132,1218,4588,3133,729,6468,2091,4414,990,2740,7611,9325,7736,6614,6397,3580,53,3460,2568,214,9994,4216,1898,6484,6243,3642,9021,874,3304,2652,9966,5417,9213,7725,8624,7203,432,1294,560,9740,1850,8009,9188,4209,9963,2273,677,5940,1305,8568,172,4865,5683,1224,1394,8902,7434,6244,3364,5098,6367,3828,7973,6554,1558,1264,1875,5994,8396,7109,6813,7278,1096,3208,4952,7842,6921,1936,9147,2742,6088,2667,2889,2446,5350,8097,5547,4237,8877,79,2764,91,5108,1981,8928,1815,7970,9846,7933,8623,1240,8531,4021,6736,4807,5845,3755,2955,27,867,9986,5132,8914,7651,9311,5007,8301,7221,7242,6419,2304,4123,9782,5933,5571,2183,7100,1352,9922,2358,2910,4675,6094,3235,9436,5741,1531,1262,6595,2943,5400,6093,5352,2861,4924,379,9892,329,8584,1453,5882,1612,2596,2988,9571,8114,9402,1259,1914,2818,7850,3640,4962,6653,9814,3890,8025,3622,5073,6023,3774,5351,8801,8679,7403,6557,8294,6564,5130,4649,7180,6743,9635,215,4117,3012,8850,7512,9193,5968,6622,6367,457,2556,8377,1109,7507,5691,9892,5115,1496,4225,7920,3639,7812,9889,1086,2436,3905,1131,4902,2173,768,2675,6519,9532,8964,8822,4298,303,8591,4020,2580,1585,3366,520,5185,1342,1995,4433,1003,4735,9989,2823,2444,6798,2129,1332,9174,5968,42,9049,2552,8233,6748,2526,3523,4884,7932,8316,1110,6159,2753,2677,4195,8435,6411,8803,4962,6563,5380,2789,6337,1014,6931,459,4564,311,4980,2498,1406,2566,1899,9983,251,3801,3789,9068,141,7810,8720,3032,7410,6217,5508,2827,8688,9621,3079,1755,7780,5845,4999,6773,9832,609,3473,4188,9485,9683,5036,7823,5556,1364,3867,5177,1696,626,9907,5281,8635,7801,5784,1335,2902,707,8160,8505,8939,9795,4093,638,3290,1168,5511,9858,2258,5055,1913,8315,8344,14,1171,3704,4492,299,561,172,7832,2373,3492,5895,4083,5651,4884,6364,9909,6596,557,2832,6755,8088,1047,8366,8338,4895,9172,4634,3401,7166,5273,2865,3517,294,7841,7163,4521,5428,6670,6710,5262,3443,4194,4581,8374,1419,492,6603,4318,9976,4704,2169,5124,1421,2719,1509,3466,4154,3540,8179,1868,5578,130,7464,9340,3337,2727,1532,4000,8504,1561,1867,5178,4859,9293,9534,2470,1240,2937,445,2966,3377,4307,571,9726,5315,5376,9941,5968,2660,2815,3522,811,875,2630,941,4290,8091,1707,3269,2257,6427,7844,9852,8948,8124,8857,5303,5934,7045,6648,593,620,2969,2505,5868,3592,4860,3903,5958,9401,3187,5637,6286,5958,8774,1832,3678,3123,5705,3031,8757,3483,347,441,1929,3131,4863,5269,8864,8148,677,5017,6436,2682,2287,6155,7598,5744,5831,95,7313,2233,7330,487,6855,3464,1882,5415,4841,9791,9147,890,1284,7891,2643,8634,1000,2967,3949,9831,5450,9817,320,374,6271,7159,3790,9589,2265,699,2195,2997,9914,4678,3825,7129,5150,8862,6093,2786,5661,8918,9379,5650,4227,9778,5489,8808,526,8914,2492,5993,9348,3226,8098,7719,1956,1211,9759,3212,2604,2347,9029,2291,9779,842,8825,5672,1319,770,9905,2444,8909,2883,4311,938,4836,7789,4600,3426,7741,4628,8676,1023,2301,4716,6831,737,43,5678,8673,9886,5903,1180,3280,7100,1311,6954,531,4645,3257,3210,2817,3308,1322,1526,173,59,4774,8516,8481,8602,6947,1061,1515,8573,5546,2761,3277,8366,8999,1013,1018,1056,2280,7147,2219,1704,8472,5313,8415,5560,4539,2178,9621,9590,1936,9503,1153,9859,84,2573,707,4461,8933,6961,4984,9713,5886,2500,8597,5939,8788,7487,4056,7412,2794,7904,9505,8916,424,9512,9141,9341,3176,4284,9618,9398,9802,7400,5451,2653,4981,2629,5181,4917,5178,3425,8739,7929,4785,4408,6037,2716,5164,1592,3817,5382,3181,2891,7229,1570,5081,539,8537,92,761,42,9106,2924,3651,4022,6109,6446,6331,3961,7232,7083,4761,8319,1458,5631,715,1574,3026,907,6658,77,6429,2685,7113,725,9137,3647,6126,5622,8329,5725,2173,9,5675,5957,1583,6202,9384,3513,8026,5765,9399,7090,9056,1495,6429,2583,1416,7354,6350,8601,3452,447,1509,4685,1645,2067,2080,7480,7173,5725,6669,5205,6575,5063,6486,1686,5582,6153,8343,1259,7988,7128,6030,3725,9434,2679,7008,4663,2027,5492,8757,582,8520,3900,3023,7843,3791,8486,5811,6913,7203,6846,8710,2030,8102,192,7061,5859,7693,4595,3229,2311,5457,5896,2503,4343,8867,9243,7933,9826,2225,8030,6309,7818,5698,8328,521,7125,4167,9699,3062,8781,2884,289,7528,9373,4994,2169,736,33,3811,5569,2536,5166,5374,7361,9410,3777,4487,924,1038,584,7225,1820,3977,3682,7751,8772,1034,8919,2673,2851,3215,88,3171,8410,3120,3600,230,8210,7906,5356,5718,4345,9403,6649,9458,2158,5543,1942,4116,4324,1574,942,5532,927,6302,1128,3389,4064,829,8019,6346,6008,1148,1391,2406,7307,7012,8402,6145,1761,2798,2364,566,2782,7466,8731,8629,7733,7229,6003,9266,7088,4046,4096,4425,9351,121,4379,6525,9234,5440,4691,1953,2580,8410,3080,2653,6396,8909,2116,3012,3098,9212,1176,8859,1168,5017,509,1320,8281,7550,1539,8678,116,4565,4335,3223,3073,1911,4186,9536,6535,4421,8650,4456,103,1671,6536,5939,9809,2664,8051,9848,5629,3118,8038,4011,2702,2753,5468,522,3455,3092,8822,7621,8676,5287,2095,9987,2813,5983,9473,8416,7040,7360,5969,5372,1279,7527,7939,4464,4262,2517,1834,4187,7186,9736,8251,8010,7492,1405,4403,6140,8937,1629,9857,4953,149,2594,6275,8326,2882,6290,7895,2933,540,5238,3602,3969,6534,8726,2751,3132,7680,7510,4935,6351,4456,5469,7146,3392,596,9379,901,9041,3132,556,8698,8082,5470,4208,935,2076,6134,844,6585,6864,6107,4079,5708,7180,6010,6521,9446,442,6360,2111,2263,7724,6668,4113,2768,7284,8677,5935,6021,9234,1683,2957,2426,4990,8418,2507,1029,8079,9176,635,4587,3293,44,7064,6664,4427,8181,2732,471,1789,2235,6678,4482,9104,7400,1187,5321,4247,8864,7190,2802,362,5589,4148,4191,4272,6341,5605,978,9352,2905,7001,4343,9230,1663,3887,9406,1692,1628,8118,9846,4536,6704,2029,6382,7166,7664,8544,7336,9446,2687,7807,8433,2850,4678,5733,4562,1153,7221,8488,9812,8580,3136,4845,8733,6327,4278,8719,7675,8583,5481,1007,5343,7562,6120,8976,5688,2321,3608,3818,9991,6026,9803,1245,4229,6905,7350,4728,6820,8269,2785,9627,6574,3635,6399,4639,5124,2275,4190,7205,3511,3305,7847,1658,8108,9702,2589,1024,4193,9925,280,2434,5212,6517,5386,6006,2292,1286,9746,8353,1002,7669,6069,2655,5677,5952,1411,5867,8329,9125,1790,9117,7637,7215,8196,9982,7942,3042,2055,5227,6700,2165,8943,4909,7605,9367,2725,2843,3705,7190,3114,6677,2126,8959,493,5072,2607,8900,3936,9820,5496,2537,8262,3725,5160,7018,1644,652,5640,8363,4900,2784,7187,1599,4724,3344,2800,9986,1146,8702,5152,1508,492,2238,2256,1169,2899,9433,4319,2794,784,5559,5174,4477,7672,7752,2443,1822,8196,5163,4757,9752,4145,5069,944,8570,75,8753,7275,4230,18,8590,5913,1086,4266,9731,986,8829,9115,7238,1098,7921,6804,7650,8287,7775,9096,8033,5290,9278,704,8492,3480,9497,2739,6479,9477,4679,9924,5806,8030,516,4448,2425,6855,3542,8807,6880,6041]],"expected":"14469192","label":"height=[3867,4969,1690,6489,7845,2539,1476,1089,324,65…"}]}
```
- [ ] I solved it

:::hint
Start with the widest container: pointers at both ends. Moving the **taller** line inward can never help: the width shrinks and the height is still limited by the shorter line. So which pointer should move?
:::

:::solution
Two pointers from both ends; compute the area, then move the pointer at the **shorter** line inward. Any container using the shorter line with a closer partner is narrower and no taller, so the shorter line has already given its best answer and can be discarded. **Time** $O(n)$, **space** $O(1)$.

:::code
```python
def max_area(height):
    lo, hi, best = 0, len(height) - 1, 0
    while lo < hi:
        best = max(best, min(height[lo], height[hi]) * (hi - lo))
        if height[lo] < height[hi]:
            lo += 1
        else:
            hi -= 1
    return best
```
```c
int max_area(const int *height, int n) {
    int lo = 0, hi = n - 1, best = 0;
    while (lo < hi) {
        int h = height[lo] < height[hi] ? height[lo] : height[hi];
        if (h * (hi - lo) > best) best = h * (hi - lo);
        if (height[lo] < height[hi]) lo++;
        else hi--;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

int maxArea(const vector<int>& height) {
    int lo = 0, hi = (int)height.size() - 1, best = 0;
    while (lo < hi) {
        best = max(best, min(height[lo], height[hi]) * (hi - lo));
        if (height[lo] < height[hi]) lo++;
        else hi--;
    }
    return best;
}
```
```java
class Solution {
    static int maxArea(int[] height) {
        int lo = 0, hi = height.length - 1, best = 0;
        while (lo < hi) {
            best = Math.max(best, Math.min(height[lo], height[hi]) * (hi - lo));
            if (height[lo] < height[hi]) lo++;
            else hi--;
        }
        return best;
    }
}
```
```javascript
function maxArea(height) {
  let lo = 0, hi = height.length - 1, best = 0;
  while (lo < hi) {
    best = Math.max(best, Math.min(height[lo], height[hi]) * (hi - lo));
    if (height[lo] < height[hi]) lo++;
    else hi--;
  }
  return best;
}
```
:::
:::
:::

:::medium Longest Substring Without Repeating Characters
*Like LeetCode 3.*

Return the length of the longest substring of `s` with no repeated characters.

**Examples:** `"abcabcbb"` → `3` (`"abc"`), `"bbbbb"` → `1`, `"pwwkew"` → `3` (`"wke"`)

```playground Longest Substring Without Repeating Characters
def length_of_longest_substring(s):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("abcabcbb", 3),
    ("bbbbb", 1),
    ("pwwkew", 3),
    ("", 0),
    ("dvdf", 3),
    ("abba", 2),
    ("abcdefghijklmnopqrstuvwxyz" * 1000, 26),
]
for s, want in tests:
    got = length_of_longest_substring(s)
    label = s if len(s) < 30 else f"<{len(s)} chars>"
    print("✅" if got == want else "❌", f"length_of_longest_substring({label!r}) = {got}, expected {want}")
```



```judge
{"py":"length_of_longest_substring","params":[["s","string"]],"returns":"int","cases":[{"args":["abcabcbb"],"expected":"3","label":"s=\"abcabcbb\""},{"args":["bbbbb"],"expected":"1","label":"s=\"bbbbb\""},{"args":["pwwkew"],"expected":"3","label":"s=\"pwwkew\""},{"args":[""],"expected":"0","label":"s=\"\""},{"args":["dvdf"],"expected":"3","label":"s=\"dvdf\""},{"args":["abba"],"expected":"2","label":"s=\"abba\""},{"args":["abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrstuvwxyz"],"expected":"26","label":"s=\"abcdefghijklmnopqrstuvwxyzabcdefghijklmnopqrst…"}]}
```
- [ ] I solved it

:::hint
Sliding window. Remember the **last index** where each character was seen. When `s[right]` was last seen inside the current window, jump `left` to just after that position.
:::

:::solution
Keep `last[ch]` = the most recent index of each character. When the new character was seen at or after `left`, the window must start after that occurrence. `left` never moves backwards (the `"abba"` test catches that bug). **Time** $O(n)$, **space** $O(\text{alphabet size})$.

:::code
```python
def length_of_longest_substring(s):
    last = {}
    left = best = 0
    for right, ch in enumerate(s):
        if ch in last and last[ch] >= left:
            left = last[ch] + 1
        last[ch] = right
        best = max(best, right - left + 1)
    return best
```
```c
#include <string.h>

int length_of_longest_substring(const char *s) {
    int last[256];
    for (int i = 0; i < 256; i++) last[i] = -1;
    int left = 0, best = 0, n = (int)strlen(s);
    for (int right = 0; right < n; right++) {
        unsigned char ch = (unsigned char)s[right];
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = right;
        if (right - left + 1 > best) best = right - left + 1;
    }
    return best;
}
```
```cpp
#include <algorithm>
#include <string>
#include <vector>
using namespace std;

int lengthOfLongestSubstring(const string& s) {
    vector<int> last(256, -1);
    int left = 0, best = 0;
    for (int right = 0; right < (int)s.size(); right++) {
        unsigned char ch = s[right];
        if (last[ch] >= left) left = last[ch] + 1;
        last[ch] = right;
        best = max(best, right - left + 1);
    }
    return best;
}
```
```java
import java.util.*;

class Solution {
    static int lengthOfLongestSubstring(String s) {
        Map<Character, Integer> last = new HashMap<>();
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char ch = s.charAt(right);
            Integer prev = last.get(ch);
            if (prev != null && prev >= left) left = prev + 1;
            last.put(ch, right);
            best = Math.max(best, right - left + 1);
        }
        return best;
    }
}
```
```javascript
function lengthOfLongestSubstring(s) {
  const last = new Map();
  let left = 0, best = 0;
  for (let right = 0; right < s.length; right++) {
    const prev = last.get(s[right]);
    if (prev !== undefined && prev >= left) left = prev + 1;
    last.set(s[right], right);
    best = Math.max(best, right - left + 1);
  }
  return best;
}
```
:::
:::
:::

:::hard Trapping Rain Water
*Like LeetCode 42.*

`height[i]` is the height of a bar of width 1. After it rains, how much water is trapped between the bars?

**Example:** `[0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1]` → `6`

```playground Trapping Rain Water
def trap(height):
    # Write your solution here
    pass

# ---- tests ----
import random
random.seed(11)
big = [random.randint(0, 1000) for _ in range(100_000)]
def reference(h):   # O(n) with prefix and suffix maxima
    n = len(h)
    if n == 0: return 0
    lm, rm = [0] * n, [0] * n
    lm[0], rm[-1] = h[0], h[-1]
    for i in range(1, n): lm[i] = max(lm[i - 1], h[i])
    for i in range(n - 2, -1, -1): rm[i] = max(rm[i + 1], h[i])
    return sum(min(lm[i], rm[i]) - h[i] for i in range(n))
tests = [
    ([0, 1, 0, 2, 1, 0, 1, 3, 2, 1, 2, 1], 6),
    ([4, 2, 0, 3, 2, 5], 9),
    ([], 0),
    ([3, 0, 3], 3),
    ([1, 2, 3, 4], 0),
    (big, reference(big)),
]
for h, want in tests:
    got = trap(list(h))
    label = h if len(h) < 20 else f"[{len(h)} bars]"
    print("✅" if got == want else "❌", f"trap({label}) = {got}, expected {want}")
```



```judge
{"py":"trap","params":[["height","int[]"]],"returns":"long","cases":[{"args":[[0,1,0,2,1,0,1,3,2,1,2,1]],"expected":"6","label":"height=[0,1,0,2,1,0,1,3,2,1,2,1]"},{"args":[[4,2,0,3,2,5]],"expected":"9","label":"height=[4,2,0,3,2,5]"},{"args":[[]],"expected":"0","label":"height=[]"},{"args":[[3,0,3]],"expected":"3","label":"height=[3,0,3]"},{"args":[[1,2,3,4]],"expected":"0","label":"height=[1,2,3,4]"},{"args":[[637,261,759,367,814,707,965,861,757,667,944,542,29,860,476,794,965,255,664,53,922,160,115,380,480,889,252,389,556,104,587,255,13,748,221,417,286,186,938,888,784,398,163,780,816,73,142,632,632,455,129,135,1,995,892,5,214,792,220,983,169,893,170,296,321,984,203,552,897,694,640,209,186,963,991,707,201,989,988,915,392,305,22,369,424,169,958,149,270,66,339,308,837,617,600,3,610,694,724,346,67,317,363,838,313,492,713,323,189,492,483,721,180,58,262,998,961,23,972,767,366,865,413,18,562,806,428,374,385,592,861,9,463,47,724,185,638,978,977,201,121,773,251,951,839,964,473,352,524,363,914,537,256,794,473,110,603,766,799,816,376,880,302,37,443,968,93,213,348,525,625,371,940,151,348,282,946,719,558,94,319,702,324,313,181,817,80,641,152,738,705,316,495,165,737,49,82,615,546,945,415,32,243,758,608,352,846,256,466,666,431,149,57,938,653,33,820,505,342,858,212,133,749,577,972,135,645,918,806,423,109,172,444,381,152,60,865,430,301,144,464,944,635,872,173,999,534,464,983,499,705,747,325,490,280,298,481,413,923,150,115,386,841,544,982,183,642,959,511,888,346,184,91,503,278,527,800,561,888,514,369,64,804,814,793,364,711,601,679,35,777,313,372,572,721,684,287,855,497,271,788,707,733,300,979,968,348,665,182,594,872,11,485,560,792,256,333,687,280,474,295,836,512,662,689,816,365,356,280,659,353,755,960,848,418,358,944,863,176,890,887,704,460,999,373,979,342,530,145,542,170,203,856,370,959,874,488,289,708,80,736,686,747,426,175,631,799,958,594,528,681,958,430,309,638,566,793,887,652,277,737,28,200,163,600,451,639,665,185,224,777,702,184,646,735,42,482,231,169,55,913,136,113,324,991,185,494,198,561,36,425,476,359,389,678,626,73,604,209,243,735,924,382,0,358,415,974,285,876,419,887,117,705,851,560,382,987,36,563,628,308,97,302,558,524,347,973,594,300,981,360,838,132,429,419,832,577,657,551,378,478,145,160,610,391,577,488,980,203,991,136,623,93,359,840,914,677,0,391,110,333,579,938,629,552,144,333,644,897,912,577,384,439,442,1000,231,505,298,491,995,725,388,393,984,875,935,162,610,608,266,758,308,508,257,425,20,326,967,314,503,951,293,146,488,24,124,675,636,983,454,251,300,40,800,139,846,401,13,491,545,573,280,249,957,485,800,37,251,501,274,864,158,738,292,300,504,622,486,530,660,884,618,901,761,916,121,16,778,129,307,289,546,725,344,628,303,748,542,27,475,358,369,698,762,832,604,135,37,2,258,566,466,702,938,110,909,703,558,195,14,439,797,826,437,609,589,705,725,976,647,664,493,879,933,861,394,487,401,698,872,736,201,920,303,476,849,776,67,310,856,3,711,797,443,596,293,663,799,483,932,318,146,169,489,711,562,910,509,996,338,550,157,435,599,554,831,49,70,750,235,273,839,87,810,64,679,964,26,341,739,439,70,414,718,498,50,126,862,125,224,629,661,844,975,113,729,916,137,299,722,940,448,153,187,625,189,423,821,165,68,637,218,44,568,110,676,388,763,73,286,58,584,589,121,760,408,899,638,137,10,442,93,322,701,614,501,501,361,961,671,383,936,57,141,714,301,154,582,646,694,517,297,932,964,568,563,635,225,269,64,564,241,260,852,768,290,529,998,136,827,240,884,380,464,754,398,183,134,730,19,670,349,87,586,683,36,93,884,127,518,608,464,244,399,897,473,491,986,331,110,815,543,30,555,742,393,54,868,154,967,974,439,697,813,228,767,118,85,996,933,681,503,840,216,143,718,639,384,362,855,240,296,341,952,628,722,357,815,395,387,139,740,851,366,663,303,823,646,443,984,872,370,529,37,606,587,220,757,184,405,64,99,37,33,190,207,200,40,501,910,959,492,677,778,356,0,437,481,307,911,957,634,943,438,331,476,472,102,196,158,669,162,72,383,889,394,889,901,480,155,565,260,112,284,838,165,768,293,688,240,33,493,917,32,352,946,770,377,323,960,60,704,22,689,467,483,869,968,159,120,804,684,332,298,464,690,245,746,167,34,205,731,25,588,236,672,80,632,410,933,996,723,372,696,319,188,479,370,289,68,749,735,479,167,794,246,179,688,213,963,44,661,623,440,743,998,277,6,473,62,463,797,697,420,173,46,34,561,855,857,531,578,358,962,96,733,72,242,920,822,502,94,958,482,55,699,249,659,51,509,406,800,61,49,261,853,417,456,313,655,52,896,38,972,994,199,183,712,520,655,412,192,544,239,86,949,321,809,110,88,554,943,165,612,77,877,747,219,639,17,451,552,366,498,433,585,786,385,534,640,135,743,12,934,774,314,705,459,912,846,229,567,118,142,319,494,89,798,790,269,839,412,320,135,132,549,83,482,250,713,86,817,438,990,590,682,251,282,62,504,717,254,49,720,204,815,292,903,382,906,100,73,430,787,321,388,770,787,569,0,917,292,669,962,777,134,588,28,452,146,836,704,671,800,977,19,745,48,718,437,274,109,831,824,391,575,133,328,67,313,173,140,268,509,692,330,292,34,65,555,782,756,570,28,28,124,51,992,133,846,365,446,880,264,972,974,626,17,236,540,439,128,371,206,338,366,12,167,598,634,846,167,744,97,274,543,620,175,645,726,147,456,783,961,444,813,439,121,341,324,456,936,233,472,610,444,175,452,49,785,684,958,164,545,484,992,503,610,1,106,129,833,870,429,701,53,212,1,33,930,590,241,493,721,902,362,402,475,220,206,283,841,205,310,575,528,365,782,769,804,247,375,360,828,254,833,679,860,930,870,63,632,506,410,357,146,146,851,244,501,390,38,96,173,406,101,771,734,288,921,942,204,815,816,773,331,488,699,481,883,546,638,93,819,203,385,705,10,106,524,619,600,635,189,832,398,22,324,694,27,624,319,525,392,513,487,558,720,707,408,460,806,835,593,946,957,709,570,686,62,549,150,817,426,371,981,607,20,695,788,534,211,290,293,79,27,89,792,364,625,594,883,777,963,731,423,314,991,951,14,281,951,733,240,73,38,771,90,686,984,979,307,918,359,704,820,858,954,756,620,625,575,213,494,529,94,917,123,244,350,998,804,557,433,402,992,3,687,399,387,182,768,668,541,921,212,932,693,628,329,395,331,111,863,705,910,566,704,732,382,254,908,102,217,300,312,816,274,816,637,79,918,973,171,78,647,422,784,189,230,671,64,583,579,641,850,655,899,559,745,416,426,236,435,494,541,610,926,250,309,428,287,86,619,910,989,338,191,431,31,152,118,302,576,568,617,576,188,444,194,333,608,104,661,805,706,338,746,78,62,975,496,141,854,531,980,74,326,193,870]],"expected":"751998","label":"height=[637,261,759,367,814,707,965,861,757,667,944,54…"}]}
```
- [ ] I solved it

:::hint
The water above bar `i` is `min(tallest bar to its left, tallest bar to its right) - height[i]`. You could precompute both maxima in two arrays. For $O(1)$ space: with pointers at both ends, the side with the **smaller** running maximum is the one whose water level you already know for sure.
:::

:::solution
Two pointers with `left_max` and `right_max`. If `left_max < right_max`, the water at `lo` is limited by `left_max`: there's definitely a taller bar somewhere on the right, so `left_max - height[lo]` is exact. Add it and move `lo`. Otherwise do the same on the right. **Time** $O(n)$, **space** $O(1)$. (The test's `reference` function shows the simpler $O(n)$-space version with prefix and suffix maxima.)

:::code
```python
def trap(height):
    lo, hi = 0, len(height) - 1
    left_max = right_max = water = 0
    while lo < hi:
        left_max = max(left_max, height[lo])
        right_max = max(right_max, height[hi])
        if left_max < right_max:
            water += left_max - height[lo]
            lo += 1
        else:
            water += right_max - height[hi]
            hi -= 1
    return water
```
```c
long long trap(const int *height, int n) {
    int lo = 0, hi = n - 1, left_max = 0, right_max = 0;
    long long water = 0;
    while (lo < hi) {
        if (height[lo] > left_max) left_max = height[lo];
        if (height[hi] > right_max) right_max = height[hi];
        if (left_max < right_max) water += left_max - height[lo++];
        else water += right_max - height[hi--];
    }
    return water;
}
```
```cpp
#include <algorithm>
#include <vector>
using namespace std;

long long trap(const vector<int>& height) {
    int lo = 0, hi = (int)height.size() - 1, leftMax = 0, rightMax = 0;
    long long water = 0;
    while (lo < hi) {
        leftMax = max(leftMax, height[lo]);
        rightMax = max(rightMax, height[hi]);
        if (leftMax < rightMax) water += leftMax - height[lo++];
        else water += rightMax - height[hi--];
    }
    return water;
}
```
```java
class Solution {
    static long trap(int[] height) {
        int lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0;
        long water = 0;
        while (lo < hi) {
            leftMax = Math.max(leftMax, height[lo]);
            rightMax = Math.max(rightMax, height[hi]);
            if (leftMax < rightMax) water += leftMax - height[lo++];
            else water += rightMax - height[hi--];
        }
        return water;
    }
}
```
```javascript
function trap(height) {
  let lo = 0, hi = height.length - 1, leftMax = 0, rightMax = 0, water = 0;
  while (lo < hi) {
    leftMax = Math.max(leftMax, height[lo]);
    rightMax = Math.max(rightMax, height[hi]);
    if (leftMax < rightMax) water += leftMax - height[lo++];
    else water += rightMax - height[hi--];
  }
  return water;
}
```
:::
:::
:::

:::hard Minimum Window Substring
*Like LeetCode 76.*

Given strings `s` and `t`, return the **shortest substring of `s`** that contains every character of `t` (including duplicates). Return `""` if there's none. If several are equally short, return the leftmost.

**Example:** `s = "ADOBECODEBANC", t = "ABC"` → `"BANC"`

```playground Minimum Window Substring
def min_window(s, t):
    # Write your solution here
    pass

# ---- tests ----
tests = [
    ("ADOBECODEBANC", "ABC", "BANC"),
    ("a", "a", "a"),
    ("a", "aa", ""),
    ("aa", "aa", "aa"),
    ("ab", "b", "b"),
    ("cabwefgewcwaefgcf", "cae", "cwae"),
    ("x" * 50_000 + "abc" + "y" * 50_000, "cba", "abc"),
]
for s, t, want in tests:
    got = min_window(s, t)
    label = s if len(s) < 30 else f"<{len(s)} chars>"
    print("✅" if got == want else "❌", f"min_window({label!r}, {t!r}) = {got!r}, expected {want!r}")
```



```judge
{"py":"min_window","params":[["s","string"],["t","string"]],"returns":"string","cases":[{"args":["ADOBECODEBANC","ABC"],"expected":"\"BANC\"","label":"s=\"ADOBECODEBANC\", t=\"ABC\""},{"args":["a","a"],"expected":"\"a\"","label":"s=\"a\", t=\"a\""},{"args":["a","aa"],"expected":"\"\"","label":"s=\"a\", t=\"aa\""},{"args":["aa","aa"],"expected":"\"aa\"","label":"s=\"aa\", t=\"aa\""},{"args":["ab","b"],"expected":"\"b\"","label":"s=\"ab\", t=\"b\""},{"args":["cabwefgewcwaefgcf","cae"],"expected":"\"cwae\"","label":"s=\"cabwefgewcwaefgcf\", t=\"cae\""},{"args":["xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxabcyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyyy","cba"],"expected":"\"abc\"","label":"s=\"xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx…, t=\"cba\""}]}
```
- [ ] I solved it

:::hint
Count what `t` needs. Grow the window on the right; keep a counter `missing` of how many required characters are still not covered. When `missing` hits 0, the window is valid: shrink from the left as far as possible while it stays valid, recording the best window.
:::

:::solution
`need[ch]` holds how many more of `ch` the window needs (it goes negative for extras). `missing` starts at `len(t)`. Adding a character that was still needed decreases `missing`. When `missing == 0`, record the window, then remove `s[left]`: if that makes it needed again, `missing` goes back up and we resume growing. Each index enters and leaves the window once: **time** $O(|s| + |t|)$, **space** $O(\text{alphabet})$.

:::code
```python
def min_window(s, t):
    need = {}
    for ch in t:
        need[ch] = need.get(ch, 0) + 1
    missing = len(t)
    left = 0
    best_start, best_len = 0, float("inf")
    for right, ch in enumerate(s):
        if need.get(ch, 0) > 0:
            missing -= 1
        need[ch] = need.get(ch, 0) - 1
        while missing == 0:
            if right - left + 1 < best_len:
                best_start, best_len = left, right - left + 1
            out = s[left]
            need[out] += 1
            if need[out] > 0:
                missing += 1
            left += 1
    return "" if best_len == float("inf") else s[best_start:best_start + best_len]
```
```c
#include <stdlib.h>
#include <string.h>

/* Returns a newly allocated string; the caller must free() it. */
char *min_window(const char *s, const char *t) {
    int need[256] = {0};
    int missing = (int)strlen(t), n = (int)strlen(s);
    for (const char *p = t; *p; p++) need[(unsigned char)*p]++;
    int left = 0, best_start = 0, best_len = n + 1;
    for (int right = 0; right < n; right++) {
        if (need[(unsigned char)s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < best_len) { best_start = left; best_len = right - left + 1; }
            if (++need[(unsigned char)s[left++]] > 0) missing++;
        }
    }
    if (best_len > n) best_len = 0;
    char *out = malloc(best_len + 1);
    memcpy(out, s + best_start, best_len);
    out[best_len] = '\0';
    return out;
}
```
```cpp
#include <cstdint>
#include <string>
#include <vector>
using namespace std;

string minWindow(const string& s, const string& t) {
    vector<int> need(256, 0);
    for (unsigned char ch : t) need[ch]++;
    int missing = t.size(), left = 0, bestStart = 0, bestLen = INT32_MAX;
    for (int right = 0; right < (int)s.size(); right++) {
        if (need[(unsigned char)s[right]]-- > 0) missing--;
        while (missing == 0) {
            if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
            if (++need[(unsigned char)s[left++]] > 0) missing++;
        }
    }
    return bestLen == INT32_MAX ? "" : s.substr(bestStart, bestLen);
}
```
```java
class Solution {
    static String minWindow(String s, String t) {
        int[] need = new int[128];
        for (char ch : t.toCharArray()) need[ch]++;
        int missing = t.length(), left = 0, bestStart = 0, bestLen = Integer.MAX_VALUE;
        for (int right = 0; right < s.length(); right++) {
            if (need[s.charAt(right)]-- > 0) missing--;
            while (missing == 0) {
                if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
                if (++need[s.charAt(left++)] > 0) missing++;
            }
        }
        return bestLen == Integer.MAX_VALUE ? "" : s.substring(bestStart, bestStart + bestLen);
    }
}
```
```javascript
function minWindow(s, t) {
  const need = new Map();
  for (const ch of t) need.set(ch, (need.get(ch) ?? 0) + 1);
  let missing = t.length, left = 0, bestStart = 0, bestLen = Infinity;
  for (let right = 0; right < s.length; right++) {
    const ch = s[right];
    if ((need.get(ch) ?? 0) > 0) missing--;
    need.set(ch, (need.get(ch) ?? 0) - 1);
    while (missing === 0) {
      if (right - left + 1 < bestLen) { bestStart = left; bestLen = right - left + 1; }
      const out = s[left++];
      need.set(out, need.get(out) + 1);
      if (need.get(out) > 0) missing++;
    }
  }
  return bestLen === Infinity ? "" : s.slice(bestStart, bestStart + bestLen);
}
```
:::
:::
:::
