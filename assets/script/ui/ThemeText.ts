import { _decorator, Component, Label, director } from 'cc';
import { ThemeManager } from '../core/ThemeManager';
const { ccclass, property } = _decorator;

@ccclass('ThemeText')
export class ThemeText extends Component {
	@property({ type: Label, tooltip: '可选。为空则自动从本节点获取 Label 组件。' })
	label: Label = null;

	text_000: string = '杏仁\n的\n贪吃蛇小游戏';

	text_001: string = '铭铭\n的\n贪吃蛇小游戏';

	private _bound = false;

	onLoad() {
		if (!this.label) {
			this.label = this.getComponent(Label);
		}
		this._bind();
		this._syncInitial();
	}

	onDestroy() {
		if (this._bound) {
			director.off('theme-changed', this.onThemeChanged, this);
			this._bound = false;
		}
	}

	private _bind() {
		if (this._bound) return;
		director.on('theme-changed', this.onThemeChanged, this);
		this._bound = true;
	}

	private _syncInitial() {
		// 尝试读取场景中的 ThemeManager 的当前主题，若未找到则默认使用 texture-000
		const scene = director.getScene();
		if (!scene) { this.applyText('textures-000'); return; }
		const managers = scene.getComponentsInChildren(ThemeManager);
		if (managers && managers.length > 0) {
			this.applyText(managers[0].getCurrentTheme());
		} else {
			this.applyText('textures-000');
		}
	}

	private onThemeChanged(theme: 'textures-000' | 'textures-001') {
		this.applyText(theme);
	}

	private applyText(theme: 'textures-000' | 'textures-001') {
		if (!this.label) return;
		switch (theme) {
			case 'textures-001':
				this.label.string = this.text_001 ?? '';
				break;
			default:
				this.label.string = this.text_000 ?? '';
		}
	}
} 