import Sprite from './Sprite.js';

export default class Checkpoint extends Sprite {
    constructor(x, y) {
        super(x, y, 30, 50, 'yellow');
        this.activated = false;
    }

    activate() {
        this.activated = true;
        this.color = 'green';
    }

    draw(ctx) {
        // Bandeira de checkpoint
        ctx.fillStyle = 'brown';
        ctx.fillRect(this.x, this.y, 5, this.height);

        ctx.fillStyle = this.color;
        ctx.fillRect(this.x + 5, this.y, this.width - 5, 20);
    }
}
