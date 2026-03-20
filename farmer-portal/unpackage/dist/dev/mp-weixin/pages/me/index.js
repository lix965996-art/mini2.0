"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const handleNavigation = (type) => {
      common_vendor.index.__f__("log", "at pages/me/index.vue:96", "Navigate to:", type);
      common_vendor.index.showToast({
        title: `功能开发中: ${type}`,
        icon: "none"
      });
    };
    const handleLogout = () => {
      common_vendor.index.showModal({
        title: "退出登录",
        content: "确定要退出登录吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({
              title: "已退出登录",
              icon: "success"
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_assets._imports_0,
        b: common_vendor.o(($event) => handleNavigation("worklog")),
        c: common_vendor.o(($event) => handleNavigation("schedule")),
        d: common_vendor.o(($event) => handleNavigation("attendance")),
        e: common_vendor.o(($event) => handleNavigation("settings")),
        f: common_vendor.o(($event) => handleNavigation("help")),
        g: common_vendor.o(($event) => handleNavigation("about")),
        h: common_vendor.o(handleLogout)
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-c8e26b33"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/me/index.js.map
