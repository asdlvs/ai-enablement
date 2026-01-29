enum Direction {
  UP,
  DOWN,
  LEFT,
  RIGHT
}

interface Position {
  x: number;
  y: number;
}

class SnakeGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private gridSize: number = 20;
  private tileCount: number;
  private snake: Position[];
  private direction: Direction;
  private food: Position;
  private score: number;
  private gameOver: boolean;
  private gameSpeed: number = 100;
  private lastRenderTime: number = 0;

  constructor(canvasId: string) {
    this.canvas = document.getElementById(canvasId) as HTMLCanvasElement;
    this.ctx = this.canvas.getContext('2d')!;
    this.tileCount = this.canvas.width / this.gridSize;

    this.snake = [{ x: 10, y: 10 }];
    this.direction = Direction.RIGHT;
    this.food = this.generateFood();
    this.score = 0;
    this.gameOver = false;

    this.setupEventListeners();
    this.gameLoop(0);
  }

  private setupEventListeners(): void {
    document.addEventListener('keydown', (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (this.direction !== Direction.DOWN) {
            this.direction = Direction.UP;
          }
          e.preventDefault();
          break;
        case 'ArrowDown':
          if (this.direction !== Direction.UP) {
            this.direction = Direction.DOWN;
          }
          e.preventDefault();
          break;
        case 'ArrowLeft':
          if (this.direction !== Direction.RIGHT) {
            this.direction = Direction.LEFT;
          }
          e.preventDefault();
          break;
        case 'ArrowRight':
          if (this.direction !== Direction.LEFT) {
            this.direction = Direction.RIGHT;
          }
          e.preventDefault();
          break;
        case ' ':
          if (this.gameOver) {
            this.reset();
          }
          e.preventDefault();
          break;
      }
    });
  }

  private generateFood(): Position {
    let newFood: Position;
    do {
      newFood = {
        x: Math.floor(Math.random() * this.tileCount),
        y: Math.floor(Math.random() * this.tileCount)
      };
    } while (this.snake.some(segment => segment.x === newFood.x && segment.y === newFood.y));
    return newFood;
  }

  private update(): void {
    if (this.gameOver) return;

    const head = { ...this.snake[0] };

    switch (this.direction) {
      case Direction.UP:
        head.y--;
        break;
      case Direction.DOWN:
        head.y++;
        break;
      case Direction.LEFT:
        head.x--;
        break;
      case Direction.RIGHT:
        head.x++;
        break;
    }

    if (
      head.x < 0 ||
      head.x >= this.tileCount ||
      head.y < 0 ||
      head.y >= this.tileCount ||
      this.snake.some(segment => segment.x === head.x && segment.y === head.y)
    ) {
      this.gameOver = true;
      return;
    }

    this.snake.unshift(head);

    if (head.x === this.food.x && head.y === this.food.y) {
      this.score += 10;
      this.food = this.generateFood();
      this.gameSpeed = Math.max(50, this.gameSpeed - 2);
    } else {
      this.snake.pop();
    }
  }

  private draw(): void {
    this.ctx.fillStyle = '#000';
    this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

    this.ctx.fillStyle = '#0f0';
    this.snake.forEach((segment, index) => {
      if (index === 0) {
        this.ctx.fillStyle = '#0f0';
      } else {
        this.ctx.fillStyle = '#0c0';
      }
      this.ctx.fillRect(
        segment.x * this.gridSize + 1,
        segment.y * this.gridSize + 1,
        this.gridSize - 2,
        this.gridSize - 2
      );
    });

    this.ctx.fillStyle = '#f00';
    this.ctx.fillRect(
      this.food.x * this.gridSize + 1,
      this.food.y * this.gridSize + 1,
      this.gridSize - 2,
      this.gridSize - 2
    );

    this.ctx.fillStyle = '#fff';
    this.ctx.font = '20px Arial';
    this.ctx.fillText(`Score: ${this.score}`, 10, 25);

    if (this.gameOver) {
      this.ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
      this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

      this.ctx.fillStyle = '#fff';
      this.ctx.font = '40px Arial';
      this.ctx.textAlign = 'center';
      this.ctx.fillText('GAME OVER', this.canvas.width / 2, this.canvas.height / 2 - 20);

      this.ctx.font = '20px Arial';
      this.ctx.fillText(`Final Score: ${this.score}`, this.canvas.width / 2, this.canvas.height / 2 + 20);
      this.ctx.fillText('Press SPACE to restart', this.canvas.width / 2, this.canvas.height / 2 + 50);
      this.ctx.textAlign = 'left';
    }
  }

  private gameLoop(currentTime: number): void {
    requestAnimationFrame(this.gameLoop.bind(this));

    const deltaTime = currentTime - this.lastRenderTime;

    if (deltaTime < this.gameSpeed) {
      return;
    }

    this.lastRenderTime = currentTime;
    this.update();
    this.draw();
  }

  private reset(): void {
    this.snake = [{ x: 10, y: 10 }];
    this.direction = Direction.RIGHT;
    this.food = this.generateFood();
    this.score = 0;
    this.gameOver = false;
    this.gameSpeed = 100;
  }
}

window.addEventListener('load', () => {
  new SnakeGame('gameCanvas');
});
