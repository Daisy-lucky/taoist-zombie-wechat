/**
 * 微信小游戏适配层
 * WeChat Mini Game Adapter for Three.js
 */

// 微信小游戏全局对象
const wx = window.wx || {};

// 适配 Canvas
if (typeof canvas !== 'undefined') {
    window.HTMLCanvasElement = canvas.constructor;
    window.HTMLImageElement = Image;
    window.Image = Image;
}

// 适配 requestAnimationFrame
window.requestAnimationFrame = function(callback) {
    return wx.requestAnimationFrame ? wx.requestAnimationFrame(callback) : setTimeout(callback, 16);
};

window.cancelAnimationFrame = function(id) {
    return wx.cancelAnimationFrame ? wx.cancelAnimationFrame(id) : clearTimeout(id);
};

// 适配 localStorage
window.localStorage = {
    _data: {},
    setItem: function(key, value) {
        try {
            wx.setStorageSync(key, value);
        } catch (e) {
            this._data[key] = value;
        }
    },
    getItem: function(key) {
        try {
            return wx.getStorageSync(key);
        } catch (e) {
            return this._data[key] || null;
        }
    },
    removeItem: function(key) {
        try {
            wx.removeStorageSync(key);
        } catch (e) {
            delete this._data[key];
        }
    },
    clear: function() {
        try {
            wx.clearStorageSync();
        } catch (e) {
            this._data = {};
        }
    }
};

// 适配音频
window.AudioContext = window.AudioContext || function() {
    return {
        createBufferSource: function() {
            return {
                connect: function() {},
                start: function() {}
            };
        }
    };
};

console.log('微信小游戏适配层加载完成');
