package com.smartlibrary.auth_service.Backend.repository;


import com.smartlibrary.auth_service.Backend.entity.OtpCode;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.Optional;



@Repository
public interface OtpRepository extends JpaRepository<OtpCode, Long> {


    Optional<OtpCode> findTopByEmailOrderByIdDesc(
            String email
    );

    Optional<OtpCode> findTopByEmailAndPurposeOrderByIdDesc(String email, String purpose);


}
