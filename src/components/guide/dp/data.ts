export const climbingStairsCode = `def climb_stairs(n):
    if n <= 1:
        return 1
    dp = [0] * (n + 1)
    dp[0] = dp[1] = 1
    for i in range(2, n + 1):
        dp[i] = dp[i - 1] + dp[i - 2]
    return dp[n]`.split("\n");

export const climbingStairsPresets: Record<string, number> = {
  "n = 5": 5,
  "n = 2": 2,
  "n = 3": 3,
  "n = 6": 6,
  "n = 8": 8,
};

export const houseRobberCode = `def rob(nums):
    n = len(nums)
    if n == 0:
        return 0
    if n == 1:
        return nums[0]
    dp = [0] * n
    dp[0], dp[1] = nums[0], max(nums[0], nums[1])
    for i in range(2, n):
        dp[i] = max(dp[i - 1], dp[i - 2] + nums[i])
    return dp[-1]`.split("\n");

export const houseRobberPresets: Record<string, number[]> = {
  "Example: 2 7 9 3 1": [2, 7, 9, 3, 1],
  Increasing: [1, 2, 3, 4, 5],
  "Middle peak": [5, 1, 9, 1, 5],
  "Two houses": [4, 9],
  "Single house": [7],
};

export const maximumSubarrayCode = `def max_sub_array(nums):
    if not nums:
        return 0
    cur = best = nums[0]
    for n in nums[1:]:
        cur = max(n, cur + n)
        best = max(best, cur)
    return best`.split("\n");

export const maximumSubarrayPresets: Record<string, number[]> = {
  "Example: -2 1 -3 4 -1 2 1 -5 4": [-2, 1, -3, 4, -1, 2, 1, -5, 4],
  "All negative": [-3, -1, -4, -2],
  "Restart twice": [5, -10, 6, -1, 7],
  "All positive": [1, 2, 3, 4],
};

export const decodeWaysCode = `def num_decodings(s):
    n = len(s)
    if n == 0:
        return 0
    dp = [0] * (n + 1)
    dp[0] = 1
    dp[1] = 1 if s[0] != "0" else 0
    for i in range(2, n + 1):
        if s[i - 1] != "0":
            dp[i] += dp[i - 1]
        two = int(s[i - 2:i])
        if 10 <= two <= 26:
            dp[i] += dp[i - 2]
    return dp[n]`.split("\n");

export const decodeWaysPresets: Record<string, string> = {
  'Example: "226"': "226",
  '"12"': "12",
  '"27" (27 too big)': "27",
  '"10"': "10",
  '"06" (leading zero)': "06",
};

export const coinChangeCode = `def coin_change(coins, amount):
    dp = [0] + [float("inf")] * amount
    for a in range(1, amount + 1):
        for c in coins:
            if a - c >= 0:
                dp[a] = min(dp[a], dp[a - c] + 1)
    return dp[amount] if dp[amount] != float("inf") else -1`.split("\n");

export const coinChangePresets: Record<string, { coins: number[]; amount: number }> = {
  "11 with 1·2·5": { coins: [1, 2, 5], amount: 11 },
  "Impossible: 3 with [2]": { coins: [2], amount: 3 },
  "14 with US coins": { coins: [1, 5, 10, 25], amount: 14 },
  "6 with 1·3·4": { coins: [1, 3, 4], amount: 6 },
};

export const longestIncreasingSubsequenceCode = `def length_of_lis(nums):
    n = len(nums)
    if n == 0:
        return 0
    dp = [1] * n
    for i in range(1, n):
        for j in range(i):
            if nums[j] < nums[i]:
                dp[i] = max(dp[i], dp[j] + 1)
    return max(dp)`.split("\n");

export const longestIncreasingSubsequencePresets: Record<string, number[]> = {
  "Example: 10 9 2 5 3 7 101 18": [10, 9, 2, 5, 3, 7, 101, 18],
  "Already sorted": [1, 2, 3, 4, 5],
  Decreasing: [5, 4, 3, 2, 1],
  "Duplicates (strict)": [1, 3, 3, 2, 4],
};

export const uniquePathsCode = `def unique_paths(rows, cols):
    dp = [[1] * cols for _ in range(rows)]
    for r in range(1, rows):
        for c in range(1, cols):
            dp[r][c] = dp[r - 1][c] + dp[r][c - 1]
    return dp[rows - 1][cols - 1]`.split("\n");

interface GridInput {
  rows: number;
  cols: number;
}

export const uniquePathsPresets: Record<string, GridInput> = {
  "3 × 3": { rows: 3, cols: 3 },
  "2 × 4": { rows: 2, cols: 4 },
  "4 × 4": { rows: 4, cols: 4 },
  "1 × 5 (single road)": { rows: 1, cols: 5 },
};

export const uniquePathsWithObstaclesCode = `def unique_paths_with_obstacles(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [[0] * cols for _ in range(rows)]
    dp[0][0] = 0 if grid[0][0] == 1 else 1
    for r in range(rows):
        for c in range(cols):
            if grid[r][c] == 1:
                dp[r][c] = 0
                continue
            if r > 0:
                dp[r][c] += dp[r - 1][c]  # from top
            if c > 0:
                dp[r][c] += dp[r][c - 1]  # from left
    return dp[rows - 1][cols - 1]`.split("\n");

export const uniquePathsWithObstaclesPresets: Record<string, number[][]> = {
  "Centre obstacle": [
    [0, 0, 0],
    [0, 1, 0],
    [0, 0, 0],
  ],
  "Wall with a gap": [
    [0, 0, 1, 0],
    [0, 0, 1, 0],
    [0, 0, 0, 0],
  ],
  "Start blocked": [
    [1, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ],
  "No obstacles": [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ],
};

export const minimumPathSumCode = `def min_path_sum(grid):
    rows, cols = len(grid), len(grid[0])
    dp = [[0] * cols for _ in range(rows)]
    for r in range(rows):
        for c in range(cols):
            if r == 0 and c == 0:
                dp[r][c] = grid[r][c]
            elif r == 0:
                dp[r][c] = grid[r][c] + dp[r][c - 1]
            elif c == 0:
                dp[r][c] = grid[r][c] + dp[r - 1][c]
            else:
                dp[r][c] = grid[r][c] + min(dp[r - 1][c], dp[r][c - 1])
    return dp[rows - 1][cols - 1]`.split("\n");

export const minimumPathSumPresets: Record<string, number[][]> = {
  "Example 3×3": [
    [1, 3, 1],
    [1, 5, 1],
    [4, 2, 1],
  ],
  "Two rows": [
    [2, 1, 4, 3],
    [1, 5, 2, 1],
  ],
  "Single road": [[4, 1, 3, 2]],
};

export const longestCommonSubsequenceCode = `def lcs(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = 1 + dp[i - 1][j - 1]       # diagonal
            else:
                dp[i][j] = max(dp[i - 1][j], dp[i][j - 1])  # top vs left
    return dp[m][n]`.split("\n");

interface LcsInput {
  a: string;
  b: string;
}

export const longestCommonSubsequencePresets: Record<string, LcsInput> = {
  '"ABCBDAB" vs "BDCABA"': { a: "ABCBDAB", b: "BDCABA" },
  '"ace" vs "abcde"': { a: "ace", b: "abcde" },
  "No common letters": { a: "abc", b: "def" },
  '"aaa" vs "aa"': { a: "aaa", b: "aa" },
};

export const knapsackCode = `def knapsack(w, v, capacity):
    n = len(w)
    dp = [[0] * (capacity + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        item = i - 1
        for c in range(capacity + 1):
            dp[i][c] = dp[i - 1][c]  # top: exclude item
            if w[item] <= c:
                dp[i][c] = max(dp[i][c], v[item] + dp[i - 1][c - w[item]])  # diagonal: include item
    return dp[n][capacity]`.split("\n");

interface KnapsackInput {
  weights: number[];
  values: number[];
  capacity: number;
}

export const knapsackPresets: Record<string, KnapsackInput> = {
  "Example: cap 7": {
    weights: [1, 3, 4, 5],
    values: [1, 4, 5, 7],
    capacity: 7,
  },
  "Same items, cap 10": {
    weights: [1, 3, 4, 5],
    values: [1, 4, 5, 7],
    capacity: 10,
  },
  "Greedy trap": { weights: [2, 3, 4], values: [3, 4, 5], capacity: 5 },
  "Nothing fits": { weights: [5, 6], values: [9, 9], capacity: 3 },
};

export const editDistanceCode = `def min_distance(a, b):
    m, n = len(a), len(b)
    dp = [[0] * (n + 1) for _ in range(m + 1)]
    for j in range(n + 1):
        dp[0][j] = j
    for i in range(m + 1):
        dp[i][0] = i
    for i in range(1, m + 1):
        for j in range(1, n + 1):
            if a[i - 1] == b[j - 1]:
                dp[i][j] = dp[i - 1][j - 1]      # diagonal, no edit
            else:
                dp[i][j] = 1 + min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1])  # top, left, diagonal
    return dp[m][n]`.split("\n");

interface EditInput {
  a: string;
  b: string;
}

export const editDistancePresets: Record<string, EditInput> = {
  '"horse" → "ros"': { a: "horse", b: "ros" },
  '"kitten" → "sitting"': { a: "kitten", b: "sitting" },
  '"abc" → "abc" (same)': { a: "abc", b: "abc" },
  '"" → "abc" (insert all)': { a: "", b: "abc" },
};