import dbUtils from "../../../database/utils/index.js";

var checkUserExist = async (req, res, next) => {
  var { user } = await dbUtils.userModelUtils.getUser(req.body.userId);

  if (!user) {
    return res.status(404);
  }

  next();
};

export default checkUserExist;
