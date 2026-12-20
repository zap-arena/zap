export const containsDuplicateCode = `def contains_duplicate(nums):
    seen = set()
    for num in nums:
        if num in seen:
            return True
        seen.add(num)
    return False`.split("\n");

export const containsDuplicatePresets: Record<string, number[]> = {
  "[1, 2, 3, 1]": [1, 2, 3, 1],
  "[1, 2, 3, 4]": [1, 2, 3, 4],
  "[1, 1, 1, 3, 3, 4, 3, 2, 4, 2]": [1, 1, 1, 3, 3, 4, 3, 2, 4, 2],
};

export const twoSumCode = `def two_sum(nums, target):
    index_of = {}
    for i, num in enumerate(nums):
        complement = target - num
        if complement in index_of:
            return [index_of[complement], i]
        index_of[num] = i
    return [-1, -1]`.split("\n");

export const twoSumPresets: Record<string, { nums: number[]; target: number }> = {
  "[2,7,11,15] → 9": { nums: [2, 7, 11, 15], target: 9 },
  "[3,2,4] → 6": { nums: [3, 2, 4], target: 6 },
  "[3,3] → 6": { nums: [3, 3], target: 6 },
  "[1,2,3,4,5] → 9": { nums: [1, 2, 3, 4, 5], target: 9 },
};

export const firstUniqueCharacterCode = `def first_uniq_char(s):
    freq = {}
    for ch in s:
        freq[ch] = freq.get(ch, 0) + 1
    for i, ch in enumerate(s):
        if freq[ch] == 1:
            return i
    return -1`.split("\n");

export const firstUniqueCharacterPresets: Record<string, string> = {
  leetcode: "leetcode",
  loveleetcode: "loveleetcode",
  aabb: "aabb",
  z: "z",
  abaccdeff: "abaccdeff",
};

export const subarraySumEqualsKCode = `def subarray_sum(nums, k):
    prefix_count = {0: 1}
    sum = 0
    count = 0
    for num in nums:
        sum += num
        count += prefix_count.get(sum - k, 0)
        prefix_count[sum] = prefix_count.get(sum, 0) + 1
    return count`.split("\n");

export const subarraySumEqualsKPresets: Record<
  string,
  { nums: number[]; k: number }
> = {
  "[1,1,1] → 2": { nums: [1, 1, 1], k: 2 },
  "[1,2,3] → 3": { nums: [1, 2, 3], k: 3 },
  "[1,-1,0] → 0": { nums: [1, -1, 0], k: 0 },
};

export const groupAnagramsCode = `def group_anagrams(strs):
    groups = {}
    for s in strs:
        key = count_signature(s)
        groups.setdefault(key, []).append(s)
    return list(groups.values())

def count_signature(w):
    freq = {}
    for ch in w:
        freq[ch] = freq.get(ch, 0) + 1
    return "#".join(f"{k}{v}" for k, v in sorted(freq.items()))`.split("\n");

export const groupAnagramsPresets: Record<string, string[]> = {
  '["eat","tea","tan","ate","nat","bat"]': ["eat", "tea", "tan", "ate", "nat", "bat"],
  '["act","cat","tac"]': ["act", "cat", "tac"],
  '["a"]': ["a"],
  '["",""]': ["", ""],
};

export const topKFrequentElementsCode = `def top_k_frequent(nums, k):
    freq = {}
    for num in nums:
        freq[num] = freq.get(num, 0) + 1
    buckets = [[] for _ in range(len(nums) + 1)]
    for num, count in freq.items():
        buckets[count].append(num)
    result = []
    for count in range(len(nums), 0, -1):
        for num in buckets[count]:
            result.append(num)
            if len(result) == k:
                return result
    return result`.split("\n");

export const topKFrequentElementsPresets: Record<
  string,
  { nums: number[]; k: number }
> = {
  "[1,1,1,2,2,3] → 2": { nums: [1, 1, 1, 2, 2, 3], k: 2 },
  "[1] → 1": { nums: [1], k: 1 },
  "[4,1,-1,2,-1,2,3] → 2": { nums: [4, 1, -1, 2, -1, 2, 3], k: 2 },
};

export const longestConsecutiveSequenceCode = `def longest_consecutive(nums):
    num_set = set(nums)
    best = 0
    for num in num_set:
        if num - 1 in num_set:
            continue
        length = 1
        while num + length in num_set:
            length += 1
        best = max(best, length)
    return best`.split("\n");

export const longestConsecutiveSequencePresets: Record<string, number[]> = {
  "[100,4,200,1,3,2]": [100, 4, 200, 1, 3, 2],
  "[0,3,7,2,5,8,4,6,0,1]": [0, 3, 7, 2, 5, 8, 4, 6, 0, 1],
  "[1,2,0,1]": [1, 2, 0, 1],
  "[]": [],
};

export const validAnagramCode = `def is_anagram(s, t):
    if len(s) != len(t):
        return False
    freq = {}
    for a, b in zip(s, t):
        freq[a] = freq.get(a, 0) + 1
        freq[b] = freq.get(b, 0) - 1
    return all(count == 0 for count in freq.values())`.split("\n");

export const validAnagramPresets: Record<string, { s: string; t: string }> = {
  '"anagram" vs "nagaram"': { s: "anagram", t: "nagaram" },
  '"rat" vs "car"': { s: "rat", t: "car" },
  '"listen" vs "silent"': { s: "listen", t: "silent" },
  '"hello" vs "world"': { s: "hello", t: "world" },
};