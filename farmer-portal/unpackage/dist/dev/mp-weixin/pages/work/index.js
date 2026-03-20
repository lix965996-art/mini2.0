"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const handleAction = (type) => {
      common_vendor.index.__f__("log", "at pages/work/index.vue:79", "Action:", type);
      common_vendor.index.showToast({
        title: `功能开发中: ${type}`,
        icon: "none"
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => handleAction("scan")),
        b: common_vendor.o(($event) => handleAction("task")),
        c: common_vendor.o(($event) => handleAction("inventory")),
        d: common_vendor.o(($event) => handleAction("report"))
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-91b360c0"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/work/index.js.map
