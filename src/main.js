function quadInterp(a, b, numPoints = 5) 
{
    const step = 1 / (numPoints - 1);
    const vals = [];
    for (let i = 0; i < numPoints; i++) 
    {
        const t = i * step;
        const eased = 3 * t * t - 2 * t * t * t;
        vals.push(a + (b - a) * eased);
    }
    return vals;
}


function linInterp(a, b, numPoints = 5) 
{
    const step = 1 / (numPoints - 1);
    const vals = [];
    for (let i = 0; i < numPoints; i++) 
    {
        const t = i * step;
        vals.push(a + (b - a) * t);
    }
    return vals;
}


function interp1DArr(arr, upScale = 5) 
{
    let out = [];
    for (let i = 0; i < arr.length - 1; i++) 
    {
        out = out.concat(
            quadInterp(arr[i], arr[i + 1], upScale).slice(0, -1));
    }
    out.push(arr[arr.length - 1]);
    return out;
}


function transpose(matrix)
{
    const rows = matrix.length;
    const cols = matrix[0].length;
    const out = Array.from({ length: cols }, () => Array(rows).fill(0));

    for (let i = 0; i < cols; i++)
    {
        for (let j = 0; j < rows; j++)
        {
            out[i][j] = matrix[j][i]
        }
    }

    return out;
}


function interp2D(grid, upScale = 5) 
{
    const rowInterp = grid.map(row => interp1DArr(row, upScale));
    const gridT = transpose(rowInterp);
    const colInterp = gridT.map(col => interp1DArr(col, upScale));

    return transpose(colInterp);
}


function randomGrid(width, height, minVal = -1, maxVal = 1) 
{
    return Array.from({ length: height }, () =>
        Array.from({ length: width }, () =>
            minVal + Math.random() * (maxVal - minVal)
        )
    );
}


function sumGrids(a, b, width, height)
{
    const out = Array.from({ length: height }, () => Array(width).fill(0));
    for (let i = 0; i < height; i++)
    {
        for (let j = 0; j < width; j++)
        {
            out[i][j] = a[i][j] + b[i][j];
        }
    }
    return out;
}


function normalizeGrid(grid, targetMin = -1, targetMax = 1) 
{
    const flat = grid.flat();
    const minVal = Math.min(...flat);
    const maxVal = Math.max(...flat);
    const range = maxVal - minVal;
    if (range === 0) return grid;

    return grid.map(row => 
        row.map(val => targetMin + (val - minVal) / range * (targetMax - targetMin))
    );
}


export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}


export async function mainloop(dt, seaLevel) 
{
    let counter = 0;
    let overlay, newGrid, trend;

    while (true)
    {
        counter += 1;

        // trend = Array.from({ length: seaLevel.nRows }, () => Array(seaLevel.nCols).fill(Math.sin(counter * 0.7)));
        trend = Array.from({ length: seaLevel.nRows }, (_, y) =>
            Array.from({ length: seaLevel.nCols }, (_, x) =>
                0.3 * Math.sin(counter * 0.1 + x * 0.8 + y * 0.4)
            )
        );
        overlay = sumGrids(randomGrid(seaLevel.nCols, seaLevel.nRows, -0.5, 0.5), trend, seaLevel.nCols, seaLevel.nRows);
        newGrid = sumGrids(seaLevel.grid, overlay, seaLevel.nCols, seaLevel.nRows);

        newGrid = normalizeGrid(newGrid, -1, 1);

        const numIntermediates = 30;
        const ts = linInterp(0, 1, numIntermediates + 1).slice(1);

        for (let i = 0; i < ts.length; i++) 
        {
            const t = ts[i];
            const interBase = seaLevel.grid.map((oldRow, y) => 
                oldRow.map((oldVal, x) => oldVal + t * (newGrid[y][x] - oldVal))
            );

            const interInterp = interp2D(interBase, seaLevel.upScale2D);
            seaLevel.displayGrid(interInterp, -1, 1);

            await sleep(dt);
        }

        seaLevel.grid = newGrid;
    }
}


export class SeaLevel 
{
    constructor(ctx, canvas, nCols, upScale2D, upScaleTime) 
    {
        this.ctx = ctx;
        this.canvas = canvas;
        this.nCols = nCols;
        this.nRows = 0;
        this.upScale2D = upScale2D;
        this.upScaleTime = upScaleTime;

        this.grid = [];
        this.gridInterp = [];

        this.#resizeCanvas();
        this.#setupGrid();
    }

    #resizeCanvas() 
    {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        this.width = this.canvas.width;
        this.height = this.canvas.height;
    }

    #setupGrid() 
    {
        const cellW = this.width / this.nCols;
        const nRows = Math.ceil(this.height / cellW);
        this.nRows = nRows;

        this.grid = randomGrid(this.nCols, nRows, -1, 1);
        const gridInterp = interp2D(this.grid, this.upScale2D);
        this.gridInterp = gridInterp;
        this.displayGrid(gridInterp, -1, 1);
    }

    displayGridBW(grid, min, max)
    {
        const rows = grid.length;
        const cols = grid[0].length;
        const cellW = this.width / cols;
        const cellH = this.height / rows;

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        for (let y = 0; y < rows; y++) 
        {
            for (let x = 0; x < cols; x++) 
            {
                const val = grid[y][x];
                const t = (val - min) / (max - min);
                const shade = Math.floor(0x00 + t * (0x55 - 0x00));
                ctx.fillStyle = `rgb(${shade}, ${shade}, ${shade})`;
                ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
            }
        }
    }

    displayGrid(grid, min, max) 
    {
        const rows = grid.length;
        const cols = grid[0].length;
        const cellW = this.width / cols;
        const cellH = this.height / rows;

        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.width, this.height);

        const lerpColor = (a, b, t) => 
        {
            const ar = (a >> 16) & 0xff, ag = (a >> 8) & 0xff, ab = a & 0xff;
            const br = (b >> 16) & 0xff, bg = (b >> 8) & 0xff, bb = b & 0xff;
            const r = Math.round(ar + (br - ar) * t);
            const g = Math.round(ag + (bg - ag) * t);
            const b_ = Math.round(ab + (bb - ab) * t);
            return `rgb(${r}, ${g}, ${b_})`;
        };

        // const stops = [
        //     0.00, 0x111111,
        //     0.72, 0x241140,
        //     0.86, 0x4b1681,
        //     0.90, 0x8800ff,
        //     1.0, 0xffffff
        // ];

        const stops = [
            0.00, 0x17345c,
            0.70, 0x28649a,
            0.85, 0x559bd0,
            0.97, 0x91c5e5,
            0.98, 0xc9e4f2,
            0.995, 0xf0f5f8,
            1.00, 0xffffff
        ];

        function getColor(t) 
        {
            for (let i = 0; i < stops.length - 2; i += 2) {
                const p1 = stops[i], c1 = stops[i + 1];
                const p2 = stops[i + 2], c2 = stops[i + 3];
                if (t <= p2) {
                    const localT = (t - p1) / (p2 - p1);
                    return lerpColor(c1, c2, localT);
                }
            }
            return 'rgb(0,0,0)';
        }

        for (let y = 0; y < rows; y++) 
        {
            for (let x = 0; x < cols; x++) 
            {
                const val = grid[y][x];

                const t = Math.min(Math.max(
                    (val - min) / (max - min), 0
                ), 1);

                ctx.fillStyle = getColor(t);
                ctx.fillRect(x * cellW, y * cellH, cellW, cellH);
            }
        }
    }
}

window.addEventListener("DOMContentLoaded", () => 
{
    const canvas = document.getElementById("canvas");

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    const nCols = 8;
    const upScale2D = 25;
    const upScaleTime = 2;

    const seaLevel = new SeaLevel(
        ctx,
        canvas,
        nCols,
        upScale2D,
        upScaleTime
    );

    mainloop(10, seaLevel);
});