import proxy from "express-http-proxy";

export const proxyWithHeader = (serviceUrl, options = {}) => {
  const { proxyReqOptDecorator, ...restOptions } = options;

  return proxy(serviceUrl, {
    limit: "25mb",
    ...restOptions,
    proxyReqOptDecorator: (proxyReqOpts, srcReq) => {
      if (srcReq.user) {
        proxyReqOpts.headers["x-user-id"] = srcReq.user.userId;
      }
      if (proxyReqOptDecorator) {
        return proxyReqOptDecorator(proxyReqOpts, srcReq);
      }
      return proxyReqOpts;
    },
  });
};
