import api from "./api";


const authService={


login:(data)=>
api.post("/auth/login",data),



register:(data)=>
api.post("/auth/register",data),



verifyOtp:(data)=>
api.post("/api/auth/verify-otp",data),

resendOtp:(data)=>
api.post("/api/auth/resend-otp",data),

verifyLoginOtp:(data)=>
api.post("/api/auth/login/verify-otp",data),






};


export default authService;
