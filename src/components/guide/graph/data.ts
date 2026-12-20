export const numberOfIslandsCode = `def numIslands(grid):
    if not grid:
        return 0
    m, n = len(grid), len(grid[0])
    count = 0

    def dfs(i, j):
        if i < 0 or j < 0 or i >= m or j >= n or grid[i][j] != '1':
            return
        grid[i][j] = '0'  # mark visited
        dfs(i + 1, j)
        dfs(i - 1, j)
        dfs(i, j + 1)
        dfs(i, j - 1)

    for i in range(m):
        for j in range(n):
            if grid[i][j] == '1':
                count += 1
                dfs(i, j)
    return count`.split("\n");

export const numberOfIslandsPresets: Record<string, string[]> = {
  "Example 1: one island": ["11110", "11010", "11000", "00000"],
  "Example 2: three islands": ["11000", "11000", "00100", "00011"],
  "Diagonals don’t connect": ["10101", "01010", "10101", "01010"],
  "Snake shape": ["11100", "00100", "01110", "01000", "01111"],
};

export const rottenOrangesCode = `from collections import deque

def is_safe(i, j, n, m): return 0 <= i < n and 0 <= j < m

def oranges_rot(mat):
    n, m = len(mat), len(mat[0])
    q = deque((i, j) for i in range(n) for j in range(m) if mat[i][j] == 2)
    elapsed = 0
    dirs = [(1, 0), (0, 1), (-1, 0), (0, -1)]
    while q:
        size = len(q)
        rotted = False
        for _ in range(size):
            x, y = q.popleft()
            for dx, dy in dirs:
                nx, ny = x + dx, y + dy
                if is_safe(nx, ny, n, m) and mat[nx][ny] == 1:
                    mat[nx][ny] = 2
                    q.append((nx, ny))
                    rotted = True
        if rotted:
            elapsed += 1
    if any(1 in row for row in mat):
        return -1
    return elapsed`.split("\n");

export const rottenOrangesPresets: Record<string, number[][]> = {
  "Example: two waves": [
    [2, 1, 0, 2, 1],
    [1, 0, 1, 2, 1],
    [1, 0, 0, 2, 1],
  ],
  "Classic 3×3": [
    [2, 1, 1],
    [1, 1, 0],
    [0, 1, 1],
  ],
  "Single source": [
    [2, 1, 1],
    [1, 1, 1],
    [1, 1, 1],
  ],
  "Impossible: isolated fresh": [[2, 1, 0, 1]],
  "Already done": [
    [2, 0, 2],
    [0, 2, 0],
  ],
};