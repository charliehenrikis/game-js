import Sprite from './Sprite.js';

export default class BackgroundElement extends Sprite {
    constructor(x, y, width, height, type, speed, resourceManager, canvas) {
        super(x, y, width, height, 'rgba(255, 255, 255, 0.5)');
        this.type = type;
        this.speed = speed;
        this.resources = resourceManager;
        this.canvas = canvas;
    }

    update(playerVelocityX) {
        // Mover com o jogador, mas mais lento (efeito parallax)
        this.x -= playerVelocityX * this.speed;

        // Reposicionar quando sair da tela
        if (this.x + this.width < 0) {
            this.x = this.canvas.width;
        } else if (this.x > this.canvas.width) {
            this.x = -this.width;
        }
    }

    draw(ctx) {
        const sprite = this.resources ? this.resources.getImage(this.type) : null;

        if (sprite) {
            ctx.drawImage(sprite, this.x, this.y, this.width, this.height);
        } else {
            // Fallback simples
            super.draw(ctx);
        }
    }
}
