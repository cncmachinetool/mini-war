// 抖音小游戏入口：重用小程序页面逻辑
// 在小游戏项目类型中会执行 game.js，这里直接跳转到页面版入口以复用页面逻辑。
const TARGET_PAGE = '/pages/index/index';

if (typeof tt !== 'undefined') {
  const jump = () => {
    if (tt.reLaunch) {
      tt.reLaunch({ url: TARGET_PAGE });
    } else if (tt.navigateTo) {
      tt.navigateTo({ url: TARGET_PAGE });
    } else {
      console.warn('未检测到页面跳转 API，请在小程序项目类型运行或更新开发者工具。');
    }
  };

  if (tt.onShow) {
    // 确保小游戏启动时只跳转一次
    let launched = false;
    tt.onShow(() => {
      if (!launched) {
        launched = true;
        jump();
      }
    });
  } else {
    // 兼容同步场景
    jump();
  }
} else {
  // 在非抖音环境下直接提示
  console.warn('game.js 需在抖音小游戏/小程序环境运行。');
}
