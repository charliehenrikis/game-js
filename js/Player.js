import Sprite from './Sprite.js';
import SpriteAnimation from './SpriteAnimation.js';
import { CONFIG } from './config.js';

export default class Player extends Sprite {
    constructor(x, y, resourceManager) {
        // Chama o construtor da classe pai
        super(x, y, CONFIG.PLAYER_WIDTH, CONFIG.PLAYER_HEIGHT, 'red');
        this.velocityX = 0;         // Velocidade horizontal
        this.velocityY = 0;         // Velocidade vertical
        this.isJumping = false;     // Flag para indicar se está pulando
        this.direction = 1;         // Direção (1 = direita, -1 = esquerda)
        this.resources = resourceManager; // Referência ao gerenciador de recursos
        this.invulnerable = false;  // Flag de invulnerabilidade
        this.invulnerableTimer = 0; // Timer de invulnerabilidade
        this.lives = 1;             // Número de vidas
        this.state = 'idle';        // Estado atual da animação

        // Define as animações para diferentes estados
        this.animations = {
            idle: new SpriteAnimation(['player_idle']), // Parado
            walking: new SpriteAnimation(['player_walk1', 'player_idle', 'player_walk2']), // Andando
            jumping: new SpriteAnimation(['player_jump']) // Pulando
        };

        this.animations.idle.start(); // Inicia com a animação 'idle'
        this.isFallingIntoHole = false; // Flag para animação de queda em buraco
        this.fallScale = 1;           // Escala para animação de queda
        this.fadeOutTimer = 0;        // Timer para efeito de fade out
    }

    // Atualiza o estado do jogador
    update(deltaTime) {
        // Animação especial se estiver caindo em um buraco
        if (this.isFallingIntoHole) {
            // Aumenta a velocidade da queda
            this.velocityY += CONFIG.GRAVITY * 1.5;
            this.y += this.velocityY;

            // Diminui a escala gradualmente para efeito de fade out
            this.fallScale = Math.max(0, this.fallScale - 0.002 * deltaTime);

            // Game over quando desaparecer completamente
            if (this.fallScale <= 0) {
                this.deathByHole = true;
                this.gameOver = true;
            }
            return;
        }

        // Verificação de objetivo (chegada na bandeira)
        if (this.x >= 3800) {
            this.x = 3800;         // Limita a posição
            this.velocityX = 0;    // Para o movimento
            return;
        }

        // Aplica gravidade
        this.velocityY += CONFIG.GRAVITY;

        // Limita a velocidade máxima de queda para evitar que passe através do chão
        if (this.velocityY > 15) {
            this.velocityY = 15;
        }

        // Atualiza a posição baseado na velocidade
        this.x += this.velocityX;
        this.y += this.velocityY;

        // Impede que o jogador saia pela borda esquerda
        if (this.x < 0) {
            this.x = 0;
            this.velocityX = 0;
        }

        // Colisão com o chão
        if (this.y + this.height > CONFIG.GROUND_HEIGHT) {
            this.y = CONFIG.GROUND_HEIGHT - this.height;
            this.velocityY = 0;
            this.isJumping = false;
        }

        // Gerencia o timer de invulnerabilidade
        if (this.invulnerable) {
            this.invulnerableTimer -= deltaTime;
            if (this.invulnerableTimer <= 0) {
                this.invulnerable = false;
            }
        }

        // Atualiza o estado da animação
        this.updateAnimationState();
        // Atualiza todas as animações
        Object.values(this.animations).forEach(anim => anim.update());
    }

    // Atualiza o estado da animação com base no movimento
    updateAnimationState() {
        const previousState = this.state;

        // Determina o estado atual
        if (this.isJumping) {
            this.state = 'jumping';
        } else if (this.velocityX !== 0) {
            this.state = 'walking';
        } else {
            this.state = 'idle';
        }

        // Se o estado mudou, para a animação anterior e inicia a nova
        if (previousState !== this.state) {
            this.animations[previousState].stop();
            this.animations[this.state].start();
        }
    }

    // Desenha o jogador no canvas
    draw(ctx) {
        // Animação especial para queda em buraco
        if (this.isFallingIntoHole) {
            ctx.save();
            // Aplica transparência progressiva
            ctx.globalAlpha = this.fallScale;

            const sprite = this.resources.getImage('player_jump');
            if (sprite) {
                ctx.drawImage(sprite, this.x, this.y, this.width, this.height);
            } else {
                // Fallback se a imagem não carregar
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);
            }

            ctx.restore();
            return;
        }

        // Efeito de piscar durante invulnerabilidade
        if (this.invulnerable && Math.floor(Date.now() / 100) % 2 === 0) return;

        // Obtém a animação atual e o nome do frame
        const currentAnimation = this.animations[this.state];
        const spriteName = currentAnimation.getCurrentFrame();
        const sprite = this.resources.getImage(spriteName);

        // Efeito de brilho para power-ups
        if (this.powerUpColor) {
            ctx.save();
            ctx.shadowColor = this.powerUpColor;
            ctx.shadowBlur = 15;
            ctx.shadowOffsetX = 0;
            ctx.shadowOffsetY = 0;
        }

        // Desenha o sprite com a orientação correta conforme a direção
        if (sprite) {
            if (this.direction === 1) {
                // Desenha normalmente se estiver olhando para a direita
                ctx.drawImage(sprite, this.x, this.y, CONFIG.PLAYER_WIDTH, CONFIG.PLAYER_HEIGHT);
            } else {
                // Inverte horizontalmente se estiver olhando para a esquerda
                ctx.save();
                ctx.scale(-1, 1);
                ctx.drawImage(sprite, -this.x - CONFIG.PLAYER_WIDTH, this.y, CONFIG.PLAYER_WIDTH, CONFIG.PLAYER_HEIGHT);
                ctx.restore();
            }
        } else {
            // Fallback se a imagem não carregar
            super.draw(ctx);
        }

        // Restaura o contexto se tiver power-up ativo
        if (this.powerUpColor) {
            ctx.restore();
        }
    }

    // Faz o jogador pular
    jump() {
        if (!this.isJumping) {
            this.velocityY = CONFIG.JUMP_FORCE;   // Aplica força de pulo (negativa para subir)
            this.isJumping = true;                // Marca como pulando
            this.y -= 1;                          // Pequeno ajuste para evitar colisão imediata
        }
    }

    // Ativa o estado de invulnerabilidade por uma duração específica
    makeInvulnerable(duration) {
        this.invulnerable = true;
        this.invulnerableTimer = duration;
    }

    // Reduz uma vida e ativa invulnerabilidade temporária
    loseLife() {
        if (!this.invulnerable) {
            this.lives--;                        // Reduz uma vida
            this.makeInvulnerable(2000);         // 2 segundos de invulnerabilidade
            return this.lives <= 0;              // Retorna true se morreu (vidas ≤ 0)
        }
        return false;                            // Não perdeu vida se estiver invulnerável
    }
}
