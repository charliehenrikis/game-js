export default class ResourceManager {
    constructor() {
        this.images = {};                   // Objeto para armazenar as imagens carregadas
        this.soundEffects = {};             // Objeto para armazenar efeitos sonoros (não implementado ainda)
        this.loaded = false;                // Flag que indica se todos os recursos foram carregados
        this.totalResources = 0;            // Contador do total de recursos a serem carregados
        this.loadedResources = 0;           // Contador de recursos já carregados
        this.loadingErrors = false;         // Flag para indicar se houve erros no carregamento
    }

    // Método assíncrono para carregar uma imagem específica
    async loadImage(key, src) {
        this.totalResources++;              // Incrementa o contador de recursos totais
        try {
            // Cria uma Promise para carregar a imagem de forma assíncrona
            const img = await new Promise((resolve, reject) => {
                const img = new Image();    // Cria um novo objeto de imagem
                img.onload = () => {
                    console.log(`Image loaded: ${src}`);  // Log quando a imagem é carregada com sucesso
                    resolve(img);           // Resolve a Promise com a imagem carregada
                };
                img.onerror = () => reject(new Error(`Failed to load image: ${src}`));  // Rejeita a Promise em caso de erro
                setTimeout(() => reject(new Error('Image load timeout')), 5000);  // Define um timeout de 5 segundos
                img.src = src;              // Inicia o carregamento da imagem
            });
            this.images[key] = img;         // Armazena a imagem no objeto de imagens com a chave fornecida
            this.loadedResources++;         // Incrementa o contador de recursos carregados
            return img;                     // Retorna a imagem carregada
        } catch (error) {
            // Tratamento de erro caso a imagem falhe ao carregar
            console.warn(`Failed to load image ${key}, using fallback`, error);
            this.loadedResources++;         // Incrementa o contador mesmo em caso de falha
            return null;                    // Retorna null para indicar falha
        }
    }

    // Método para carregar todas as imagens do jogo
    async loadAll() {
        try {
            // Carrega todas as imagens em paralelo usando Promise.all
            await Promise.all([
                // Lista de todas as imagens a serem carregadas com suas chaves e caminhos
                // Inclui sprites do jogador em diversos estados
                this.loadImage('player_idle', 'assets/liniker.png'),
                this.loadImage('player_walk1', 'assets/liniker_walk1.png'),
                this.loadImage('player_walk2', 'assets/liniker_walk2.png'),
                this.loadImage('player_jump', 'assets/liniker.png'),
                this.loadImage('player_speed', 'assets/liniker_speed.png'),
                this.loadImage('player_jump_power', 'assets/liniker_walk1.png.png'),
                this.loadImage('player_invincible', 'assets/liniker_invincible.png'),
                // Sprites de inimigos
                this.loadImage('enemy1', 'assets/enemy.png'),
                this.loadImage('enemy2', 'assets/enemy2.png'),
                this.loadImage('enemy3', 'assets/enemy3.png'),
                this.loadImage('enemy4', 'assets/enemy4.png'),
                // Outros elementos do jogo
                this.loadImage('coin', 'assets/coin.png'),
                this.loadImage('background', 'assets/background.png'),
                this.loadImage('cloud1', 'assets/cloud1.png'),
                this.loadImage('cloud2', 'assets/cloud2.png'),
                this.loadImage('tree', 'assets/tree.png'),
                this.loadImage('platform', 'assets/platform.png'),
                // Power-ups do jogo
                this.loadImage('powerup_speed', 'assets/powerup_speed.png'),
                this.loadImage('powerup_jump', 'assets/powerup_jump.png'),
                this.loadImage('powerup_invincibility', 'assets/powerup_invincibility.png'),
                this.loadImage('powerup_time', 'assets/powerup_time.png'),
            ]);
        } catch (error) {
            // Tratamento de erro caso alguma imagem falhe ao carregar
            console.warn('Some resources failed to load, using fallbacks');
        } finally {
            // Marca o carregamento como concluído, independentemente de sucessos ou falhas
            this.loaded = true;
        }
    }

    // Método para obter uma imagem específica pelo seu identificador
    getImage(key) {
        return this.images[key];
    }

    // Método para calcular o progresso de carregamento (0 a 1)
    getLoadingProgress() {
        return this.totalResources === 0 ? 0 : (this.loadedResources / this.totalResources);
    }
}
