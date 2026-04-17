import { configureStore } from "@reduxjs/toolkit";
import authReducer from "../slices/authSlice";
import registerReducer from "../slices/registerSlice";
import forgotPasswordReducer from "../slices/forgotPasswordSlice";
import resetPasswordReducer from "../slices/resetPasswordSlice";
import oauthReducer from "../slices/oauthSlice";
import postReducer from "../slices/postSlice";
import bookmarkReducer from "../slices/bookmarkSlice";
import commentReducer from "../slices/commentSlice";
import userReducer from "../slices/userSlice";
import shareReducer from "../slices/shareSlice";
import followReducer from "../slices/followSlice";
import notificationReducer from "../slices/notificationSlice";
import userSettingReducer from "../slices/userSettingSlice";
import searchReducer from "../slices/searchSlice";
import adminReducer from "../slices/adminSlice";

const store = configureStore({
  reducer: {
    auth: authReducer,
    register: registerReducer,
    forgotPassword: forgotPasswordReducer,
    resetPassword: resetPasswordReducer,
    oauth: oauthReducer,
    posts: postReducer,
    bookmarks: bookmarkReducer,
    comments: commentReducer,
    user: userReducer,
    shares: shareReducer,
    follows: followReducer,
    notifications: notificationReducer,
    userSettings: userSettingReducer,
    search: searchReducer,
    admin: adminReducer,
  },
});

export default store;
