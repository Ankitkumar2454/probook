const ENDPOINTS = {
    auth : {
        send_otp : "/api/auth/request-otp",
        verify_otp : "/api/auth/verify-otp",
        register : "/auth/register",
        verify_mpin : "/api/auth/verify-mpin",
        set_mpin : "/api/auth/set-mpin",
    } ,
    contacts : {
        view_all : "/api/contacts",
        filter : "/api/contacts/search",
        create : "/api/contacts"
    },
    image_management : {
        upload : "/api/upload/documents"
    }
}

export default ENDPOINTS;