import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    status: false ,
    userData : null,
    initialized: false,
    verificationFailed: false,
}

const authSlice = createSlice({
    name :'auth',
    initialState,
    reducers : {
        login :(state , action) =>{
            state.status = true;
            state.userData = action.payload.userData;
            state.initialized = true;
            state.verificationFailed = false;
        },
        logout :(state) => {
            state.status = false;
            state.userData = null;
            state.initialized = true;
            state.verificationFailed = false;
        },
        authCheckFailed: (state) => {
            state.initialized = true;
            state.verificationFailed = true;
        }
    }
})

export const {login , logout, authCheckFailed} = authSlice.actions;
export default authSlice.reducer;