import { _decorator, Component, Node, Sprite, SpriteFrame, resources, director } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('ThemeManager')
export class ThemeManager extends Component {
	@property({ tooltip: '默认主题：textures-000 或 textures-001' })
	defaultTheme: string = 'textures-000';
    @property({ type: Node, tooltip: '切换按钮'})
    switch_btn: Node = null;

	public static Instance: ThemeManager = null;

	private currentTheme: 'textures-000' | 'textures-001' = 'textures-000';
	private frameMaps: Record<'textures-000' | 'textures-001', Map<string, SpriteFrame>> = {
		'textures-000': new Map<string, SpriteFrame>(),
		'textures-001': new Map<string, SpriteFrame>(),
	};
	private preloaded: boolean = false;
	private preloading: Promise<void> = null;

	private loadDirSpriteFrames(dir: 'textures-000' | 'textures-001'): Promise<SpriteFrame[]> {
		return new Promise((resolve, reject) => {
			resources.loadDir(dir, SpriteFrame, (err, assets) => {
				if (err) { reject(err); return; }
				resolve(assets as SpriteFrame[]);
			});
		});
	}

	private async preloadAllThemes(): Promise<void> {
		if (this.preloaded) return;
		if (this.preloading) { await this.preloading; return; }
		this.preloading = (async () => {
			const [a, b] = await Promise.all([
				this.loadDirSpriteFrames('textures-000'),
				this.loadDirSpriteFrames('textures-001'),
			]);
			this.frameMaps['textures-000'].clear();
			a.forEach(sf => this.frameMaps['textures-000'].set(sf.name, sf));
			this.frameMaps['textures-001'].clear();
			b.forEach(sf => this.frameMaps['textures-001'].set(sf.name, sf));
			this.preloaded = true;
			this.preloading = null;
		})();
		await this.preloading;
	}

	async onLoad() {
		ThemeManager.Instance = this;
		// 预加载两套资源，确保切换零卡顿
		await this.preloadAllThemes();
		// 应用默认主题（若需要与当前不同）
		const def = (this.defaultTheme === 'textures-001') ? 'textures-001' : 'textures-000';
		if (def !== this.currentTheme) {
			await this.applyTheme(def);
		}
        if (this.switch_btn) {
            this.switch_btn.on(Node.EventType.TOUCH_START, this.onClickToggle, this);
        }
	}

	/** 获取当前主题 */
	getCurrentTheme(): 'textures-000' | 'textures-001' {
		return this.currentTheme;
	}

	/** 将当前主题映射应用到某个节点树 */
	applyThemeToNode(root: Node): void {
		const map = this.frameMaps[this.currentTheme];
		if (!map || map.size === 0 || !root) return;
		const sprites = root.getComponentsInChildren(Sprite);
		for (let i = 0; i < sprites.length; i++) {
			const s = sprites[i];
			const current = s.spriteFrame;
			if (!current) continue;
			const target = map.get(current.name);
			if (target && target !== current) {
				s.spriteFrame = target;
			}
		}
	}

	/** 应用主题：已预加载则零卡顿 */
	async applyTheme(theme: 'textures-000' | 'textures-001'): Promise<void> {
		if (theme === this.currentTheme) return;
		await this.preloadAllThemes();
		const map = this.frameMaps[theme];
		if (!map || map.size === 0) return;

		// 替换整场景
		const sprites = this.node.scene.getComponentsInChildren(Sprite);
		for (let i = 0; i < sprites.length; i++) {
			const s = sprites[i];
			const current = s.spriteFrame;
			if (!current) continue;
			const target = map.get(current.name);
			if (target && target !== current) {
				s.spriteFrame = target;
			}
		}
		this.currentTheme = theme;
		// 广播主题变化
		director.emit('theme-changed', this.currentTheme);
	}

	/** 切换到另一套主题（可直接在 Button 的点击事件中绑定） */
	onClickToggle(): void {
        console.log('onClickToggle');
		void this.toggleTheme();
	}

	/** 按自定义数据应用主题（Button customData） */
	onClickApplyTheme(event?: any, theme?: string): void {
		const t = (theme === 'textures-001') ? 'textures-001' : (theme === 'textures-000' ? 'textures-000' : null);
		if (t) {
			void this.applyTheme(t);
		} else {
			void this.toggleTheme();
		}
	}

	/** 切换到另一套主题 */
	async toggleTheme(): Promise<void> {
		const next: 'textures-000' | 'textures-001' = (this.currentTheme === 'textures-000') ? 'textures-001' : 'textures-000';
		await this.applyTheme(next);
	}
}


