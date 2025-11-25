import Sprite from './Sprite.js';

export default class Coin extends Sprite {
    constructor(x, y, resourceManager = null) {
        super(x, y, 40, 40, 'gold');
        this.resources = resourceManager;
        this.animationFrame = 0;
        this.frameCounter = 0;
    }

    update() {
        // Animação simples de rotação
        this.frameCounter++;
        if (this.frameCounter >= 10) {
            this.frameCounter = 0;
            this.animationFrame = (this.animationFrame + 1) % 4;
        }
    }

    draw(ctx) {
        if (!this.active) return;

        const sprite = this.resources ? this.resources.getImage('coin') : null;

        if (sprite) {
            ctx.drawImage(sprite, this.x, this.y, this.width, this.height);
        } else {
            // Efeito de brilho para as moedas
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x + this.width/2, this.y + this.height/2, this.width/2, 0, Math.PI * 2);
            ctx.fill();

            // Reflexo de luz
            ctx.fillStyle = 'white';
            ctx.beginPath();
            ctx.arc(this.x + this.width/3, this.y + this.height/3, this.width/6, 0, Math.PI * 2);
            ctx.fill();
        }
    }
}
