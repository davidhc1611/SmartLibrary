package com.smartlibrary.auth_service.Backend.service;


import com.smartlibrary.auth_service.Backend.entity.OtpCode;
import com.smartlibrary.auth_service.Backend.repository.OtpRepository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;


import java.util.Random;
import java.time.LocalDateTime;



@Service
public class OtpService {



    @Autowired
    private OtpRepository otpRepository;



    private final Random random = new java.security.SecureRandom();



    // =====================================
    // GENERAR OTP
    // =====================================

    public String generateOtp(String email){
        return generateOtp(email, "REGISTRATION");
    }

    public String generateOtp(String email, String purpose){


        String code =
                String.valueOf(
                        100000 + random.nextInt(900000)
                );



        OtpCode otp = new OtpCode();


        otp.setEmail(email);

        otp.setCode(code);
        otp.setPurpose(purpose);

        otp.setVerified(false);
        otp.setExpiresAt(LocalDateTime.now().plusMinutes(10));



        otpRepository.save(otp);



        return code;

    }





    // =====================================
    // VALIDAR OTP
    // =====================================

    public boolean verifyOtp(
            String email,
            String code
    ){
        return verifyOtp(email, code, "REGISTRATION");
    }

    public boolean verifyOtp(String email, String code, String purpose){



        OtpCode otp = otpRepository
                .findTopByEmailAndPurposeOrderByIdDesc(email, purpose)
                .orElse(null);



        if(otp == null){

            return false;

        }



        if(!otp.getCode().equals(code) || otp.getExpiresAt() == null || otp.getExpiresAt().isBefore(LocalDateTime.now()) || otp.isVerified()){

            return false;

        }



        otp.setVerified(true);


        otpRepository.save(otp);



        return true;

    }





    // =====================================
    // CONSULTAR ÚLTIMO OTP
    // =====================================

    public OtpCode getLastOtp(String email){


        return otpRepository
                .findTopByEmailOrderByIdDesc(email)
                .orElse(null);

    }


}
