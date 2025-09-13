// export function maxAreaOfIsland(grid: number[][]): number {
//     if (!grid || grid.length === 0) {
//       return 0
//     }

//     const rows = grid.length
//     const cols = grid[0].length
//     function dfs(row: number, col: number, isLandArea: { value: number }) {
//       if (row < 0 || row >= rows || col < 0 || col >= cols || grid[row][col] === 0) {
//         return
//       }
//       grid[row][col] = 0
//       isLandArea.value += 1

//       dfs(row + 1, col, isLandArea)
//       dfs(row - 1, col, isLandArea)
//       dfs(row, col + 1, isLandArea)
//       dfs(row, col - 1, isLandArea)
//     }

//     let maxArea = 0
//     for (let row = 0; row < rows; row++) {
//       for (let col = 0; col < cols; col++) {
//         if (grid[row][col] === 1) {
//           let isLandArea = { value: 0 }
//           dfs(row, col, isLandArea)

//           if (isLandArea.value > maxArea) {
//             maxArea = isLandArea.value
//           }
//         }
//       }
//     }

//     return maxArea
//   }

export function maxAreaOfIsland(grid: (number | string | null)[][]): { maxArea: number, color1: number | string | null } {
  if (!grid || grid.length === 0) {
    return { maxArea: 0, color1: null };
  }

  const rows = grid.length;
  const cols = grid[0].length;

  function dfs(row: number, col: number, color1: number | string, count: { value: number }) {
    if (
      row < 0 || row >= rows ||
      col < 0 || col >= cols ||
      grid[row][col] !== color1
    ) {
      return;
    }

    grid[row][col] = null;
    count.value += 1;

    dfs(row + 1, col, color1, count);
    dfs(row - 1, col, color1, count);
    dfs(row, col + 1, color1, count);
    dfs(row, col - 1, color1, count);
  }

  let maxArea = 0;
  let maxColor: number | string | null = null;

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const color1 = grid[row][col];
      if (color1 !== 0 && color1 !== null) {
        const count = { value: 0 };
        dfs(row, col, color1, count);
        if (count.value > maxArea) {
          maxArea = count.value;
          maxColor = color1;
        }
      }
    }
  }

  return { maxArea, color1: maxColor };
}
