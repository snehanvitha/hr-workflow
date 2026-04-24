export const simulateAPI = (workflow) => {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve({
        status: "success",
        steps: workflow
      });
    }, 1000);
  });
};