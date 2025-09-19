import { _decorator, Component, Label, Node, Button, Sprite, SpriteFrame } from 'cc';
import { GameManager } from '../core/GameManager';
import { ThemeManager } from '../core/ThemeManager';
const { ccclass, property } = _decorator;

@ccclass('UIGameOver')
export class UIGameOver extends Component {
    @property({ type: Node, tooltip: '游戏结束界面的根节点' })
    gameOverRoot: Node = null;
    @property({ type: Label, tooltip: '显示最终分数的标签' })
    finalScoreLabel: Label = null;
    @property({ type: Button, tooltip: '重新开始按钮' })
    restartButton: Button = null;
    @property({ type: Button, tooltip: '返回首页按钮' })
    homeButton: Button = null;
    @property({ type: Sprite, tooltip: '动态图片' })
    resultSprite: Sprite = null;
    @property({ type: SpriteFrame, tooltip: '头像' })
    img: SpriteFrame = null;
    @property({ type: Label, tooltip: '动态评价标签' })
    resultLabel: Label = null;

    // 主题 textures-000 文案
    textLow_000: string = '像你这样没出息的大人\n我要修正你（怒）';
    textMid_000: string = '所以，不要停下来啊';
    textHigh_000: string = '你也加油！我也加油！嘎啦嘎啦！';

    // 主题 textures-001 文案
    textLow_001: string = '现在的我只是游戏菜鸟\n除此之外什么也不是（墨镜）';
    textMid_001: string = '只要我们不停下脚步\n道路就会不断延伸';
    textHigh_001: string = '好厉害！\n和狸狸卡一起加油吧（爱心符号）';

    onLoad() {
        if (this.restartButton) {
            this.restartButton.node.on('click', this.onRestartBtnClick, this);
        }
        if (this.homeButton) {
            this.homeButton.node.on('click', this.onHomeBtnClick, this);
        }
    }

    show(score: number) {
        if (this.gameOverRoot) {
            this.gameOverRoot.active = true;
        }
        if (this.finalScoreLabel) {
            this.finalScoreLabel.string = `${score}`;
        }
        // 动态图片和标签
        if (this.resultSprite && this.resultLabel) {
            this.resultSprite.spriteFrame = this.img;
            // 根据主题选择文案集
            const theme = ThemeManager.Instance?.getCurrentTheme ? ThemeManager.Instance.getCurrentTheme() : 'textures-000';
            let low = this.textLow_000, mid = this.textMid_000, high = this.textHigh_000;
            if (theme === 'textures-001') {
                low = this.textLow_001; mid = this.textMid_001; high = this.textHigh_001;
            }
            if (score <= 30) {
                this.resultLabel.string = low;
            } else if (score <= 60) {
                this.resultLabel.string = mid;
            } else {
                this.resultLabel.string = high;
            }
            // 主题应用到新节点
            if (ThemeManager.Instance) {
                ThemeManager.Instance.applyThemeToNode(this.gameOverRoot);
            }
        }
    }

    hide() {
        if (this.gameOverRoot) {
            this.gameOverRoot.active = false;
        }
    }

    // 新增：按钮事件只通知GameManager
    onRestartBtnClick() {
        GameManager.Instance?.onRestartButton();
    }
    onHomeBtnClick() {
        GameManager.Instance?.onHomeButton();
    }
} 