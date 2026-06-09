import { createSlice } from "@reduxjs/toolkit";

const userSlice = createSlice({
    name: "user",
    initialState: {
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        token: null,
        refreshToken: null,
        expiresAt: null,
        expiresIn: null,
        expiresIn: null,
    },
    reducers: {
        setUser: (state, action) => {
            state.user = action.payload;
        },
    },
});

export const { setUser, setIsAuthenticated, setIsLoading, setError, setToken, setRefreshToken, setExpiresAt, setExpiresIn } = userSlice.actions;
export default userSlice.reducer;