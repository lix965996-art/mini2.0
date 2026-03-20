"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = /* @__PURE__ */ common_vendor.defineComponent({
  __name: "index",
  setup(__props) {
    const orders = common_vendor.ref([
      {
        id: "1",
        orderNo: "BB20231216001",
        productName: "有机蔬菜礼盒",
        quantity: 2,
        amount: "128.00",
        appointmentTime: "今天 14:00-16:00",
        status: "pending",
        statusText: "待核销"
      },
      {
        id: "2",
        orderNo: "BB20231216002",
        productName: "散养土鸡蛋",
        quantity: 1,
        amount: "58.00",
        appointmentTime: "今天 15:00-17:00",
        status: "pending",
        statusText: "待核销"
      },
      {
        id: "3",
        orderNo: "BB20231216003",
        productName: "新鲜草莓",
        quantity: 3,
        amount: "180.00",
        appointmentTime: "今天 16:00-18:00",
        status: "pending",
        statusText: "待核销"
      }
    ]);
    const getStatusClass = (status) => {
      const statusMap = {
        pending: "tag-warning",
        completed: "tag-success",
        refunded: "tag-gray"
      };
      return statusMap[status] || "tag-gray";
    };
    const handleNavigation = (type) => {
      common_vendor.index.__f__("log", "at pages/orders/index.vue:130", "Navigate to:", type);
      common_vendor.index.showToast({
        title: `功能开发中: ${type}`,
        icon: "none"
      });
    };
    const handleOrderDetail = (orderId) => {
      common_vendor.index.__f__("log", "at pages/orders/index.vue:138", "Order detail:", orderId);
      common_vendor.index.showToast({
        title: "查看订单详情",
        icon: "none"
      });
    };
    const handleVerify = (orderId) => {
      common_vendor.index.__f__("log", "at pages/orders/index.vue:146", "Verify order:", orderId);
      common_vendor.index.showModal({
        title: "确认核销",
        content: "确定要核销这个订单吗？",
        success: (res) => {
          if (res.confirm) {
            common_vendor.index.showToast({
              title: "核销成功",
              icon: "success"
            });
          }
        }
      });
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => handleNavigation("inventory")),
        b: common_vendor.o(($event) => handleNavigation("scan")),
        c: common_vendor.f(orders.value, (order, k0, i0) => {
          return {
            a: common_vendor.t(order.orderNo),
            b: common_vendor.t(order.statusText),
            c: common_vendor.n(getStatusClass(order.status)),
            d: common_vendor.t(order.productName),
            e: common_vendor.t(order.quantity),
            f: common_vendor.t(order.appointmentTime),
            g: common_vendor.t(order.amount),
            h: common_vendor.o(($event) => handleVerify(order.id), order.id),
            i: order.id,
            j: common_vendor.o(($event) => handleOrderDetail(order.id), order.id)
          };
        })
      };
    };
  }
});
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-e1e6274e"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/orders/index.js.map
