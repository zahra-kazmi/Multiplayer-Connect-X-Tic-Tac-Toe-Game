export function maxAreaOfIsland(grid) {
    if (!grid || grid.length === 0) {
      return { maxArea: 0, color1: null };
    }
    const rows = grid.length;
    const cols = grid[0].length;
  
    function dfs(row, col, color1, count) {
      if (row < 0 || row >= rows || col < 0 || col >= cols || grid[row][col] !== color1) {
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
    let maxColor = null;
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
  
    return { maxArea: maxArea, color1: maxColor };
  }
  