import { login, logout, getInfo } from "@/api/user";
import { getToken, setToken, removeToken } from "@/utils/auth";
import { resetRouter } from "@/router";

const getDefaultState = () => {
  return {
    token: getToken(),
    name: "",
    avatar: "",
    menus: "", // 菜单
  };
};

const state = getDefaultState();

const mutations = {
  RESET_STATE: (state) => {
    Object.assign(state, getDefaultState());
  },
  SET_TOKEN: (state, token) => {
    state.token = token;
  },
  SET_NAME: (state, name) => {
    state.name = name;
  },
  SET_AVATAR: (state, avatar) => {
    state.avatar = avatar;
  },
  // 设置菜单
  SET_MENUS: (state, menus) => {
    state.menus = menus;
  },
};

const actions = {
  // user login
  login({ commit }, userInfo) {
    const { username, password } = userInfo;
    return new Promise((resolve, reject) => {
      login({ account: username.trim(), password: password })
        .then((response) => {
          const { data } = response;
          commit("SET_TOKEN", data);
          setToken(data);
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // get user info
  getInfo({ commit, state }) {
    return new Promise((resolve, reject) => {
      getInfo(state.token)
        .then((response) => {
          const { data } = response;

          if (!data) {
            return reject("Verification failed, please Login again.");
          }

          const { account, avatar } = data;

          // 菜单
          const menus = [
            {
              path: "/goods",
              redirect: "/goods/list",
              component: "Layout",
              meta: {
                title: "商品管理",
                icon: "form",
              },
              children: [
                {
                  path: "/list",
                  name: "list",
                  component: "list/index",
                  meta: {
                    title: "商品列表",
                    icon: "table",
                  },
                },
                {
                  path: "/add",
                  name: "add",
                  component: "add/index",
                  meta: {
                    title: "添加商品",
                    icon: "table",
                  },
                },
              ],
            },
            {
              path: "/coupons",
              redirect: "/coupons/list",
              component: "Layout",
              meta: {
                title: "优惠券管理",
                icon: "form",
              },
              children: [
                {
                  path: "/list",
                  name: "list",
                  component: "list/index",
                  meta: {
                    title: "优惠券列表",
                    icon: "table",
                  },
                },
              ],
            },
          ];

          //如果需要404 页面，请在此处添加
          menus.push(
            {
              path: "/404",
              component: "404",
              hidden: true,
            },
            {
              path: "*",
              redirect: "/404",
              hidden: true,
            }
          );

          commit("SET_NAME", account);
          commit("SET_AVATAR", avatar);
          commit("SET_MENUS", menus); // 触发vuex SET_MENUS 保存路由表到vuex
          resolve(data);
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // user logout
  logout({ commit, state }) {
    return new Promise((resolve, reject) => {
      logout(state.token)
        .then(() => {
          removeToken(); // must remove  token  first
          resetRouter();
          commit("RESET_STATE");
          resolve();
        })
        .catch((error) => {
          reject(error);
        });
    });
  },

  // remove token
  resetToken({ commit }) {
    return new Promise((resolve) => {
      removeToken(); // must remove  token  first
      commit("RESET_STATE");
      resolve();
    });
  },
};

export default {
  namespaced: true,
  state,
  mutations,
  actions,
};
