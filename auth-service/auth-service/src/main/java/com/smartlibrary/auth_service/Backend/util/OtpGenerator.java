package com.smartlibrary.auth_service.Backend.util;


import java.util.Random;


public class OtpGenerator {


    public static String generate(){


        Random random = new Random();


        int number =
                random.nextInt(900000)+100000;


        return String.valueOf(number);


    }


}