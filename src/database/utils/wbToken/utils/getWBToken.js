import { tokenModel } from "../../../models/index.js";

var getWBToken = async (userId, session) => {
  var data = await tokenModel.findOne(
    { userId, type: "read" },
    {},
    { session },
  );

  return { token: data?.token };
};

export default getWBToken;
