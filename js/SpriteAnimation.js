import { CONFIG } from './config.js';

export default class SpriteAnimation {
    constructor(frames, frameDuration = CONFIG.ANIMATION_SPEED) {
        this.frames = frames;                 // Array com os nomes dos frames da animação
        this.frameDuration = frameDuration;   // Duração de cada frame (em ticks)
        this.currentFrameIndex = 0;           // Índice do frame atual
        this.frameTimer = 0;                  // Contador de tempo para controlar mudança de frames
        this.isPlaying = false;               // Flag para indicar se a animação está em execução
    }

    // Inicia a animação do início
    start() {
        this.isPlaying = true;                // Ativa a animação
        this.currentFrameIndex = 0;           // Reset para o primeiro frame
        this.frameTimer = 0;                  // Reset do timer
    }

    // Para a animação e retorna ao primeiro frame
    stop() {
        this.isPlaying = false;               // Desativa a animação
        this.currentFrameIndex = 0;           // Reset para o primeiro frame
    }

    // Atualiza o estado da animação a cada tick do jogo
    update() {
        if (!this.isPlaying) return;          // Se não estiver em execução, não faz nada
        this.frameTimer++;                    // Incrementa o contador de tempo

        // Quando atinge a duração definida para o frame atual
        if (this.frameTimer >= this.frameDuration) {
            this.frameTimer = 0;              // Reset do timer
            // Avança para o próximo frame, voltando ao início se chegar ao fim (loop)
            this.currentFrameIndex = (this.currentFrameIndex + 1) % this.frames.length;
        }
    }

    // Retorna o nome do frame atual da animação
    getCurrentFrame() {
        return this.frames[this.currentFrameIndex];
    }
}
