/**
 * 道御僵尸 3D - 微信小游戏主入口
 * Taoist vs Zombie 3D - WeChat Mini Game
 */

import './js/libs/weapp-adapter';
import './js/libs/three.min';
import Game from './js/game';

// 创建游戏实例
const game = new Game();

// 启动游戏
game.init();
