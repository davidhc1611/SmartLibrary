package com.smartlibrary.auth_service.Backend.exception;


public class InvalidCredentialsException
        extends RuntimeException {


    public InvalidCredentialsException(String message){

        super(message);

    }


}