export class TetrisPieceData {
    static readonly SHAPES = {
        I: {
            shape: [
                [1, 1, 1, 1]
            ],
            color: 0x00FFFF
        },
        O: {
            shape: [
                [1, 1],
                [1, 1]
            ],
            color: 0xFFFF00
        },
        T: {
            shape: [
                [0, 1, 0],
                [1, 1, 1]
            ],
            color: 0x800080
        },
        S: {
            shape: [
                [0, 1, 1],
                [1, 1, 0]
            ],
            color: 0x00FF00
        },
        Z: {
            shape: [
                [1, 1, 0],
                [0, 1, 1]
            ],
            color: 0xFF0000
        },
        J: {
            shape: [
                [1, 0, 0],
                [1, 1, 1]
            ],
            color: 0x0000FF
        },
        L: {
            shape: [
                [0, 0, 1],
                [1, 1, 1]
            ],
            color: 0xFF8C00
        }
    };

    static getRandomShape(): { shape: number[][], color: number } {
        const shapes = Object.keys(this.SHAPES);
        const randomShape = shapes[Math.floor(Math.random() * shapes.length)];
        const piece = this.SHAPES[randomShape as keyof typeof this.SHAPES];
        return {
            shape: piece.shape.map(row => [...row]),
            color: piece.color
        };
    }

    static get initialX(): number {
        return 4;
    }

    static get initialY(): number {
        return 0;
    }

    static rotate(shape: number[][]): number[][] {
        const rotated: number[][] = [];
        const N = shape.length;
        
        for (let i = 0; i < N; i++) {
            rotated[i] = [];
            for (let j = 0; j < shape[0].length; j++) {
                rotated[i][j] = shape[N - 1 - j][i];
            }
        }
        
        return rotated;
    }
}