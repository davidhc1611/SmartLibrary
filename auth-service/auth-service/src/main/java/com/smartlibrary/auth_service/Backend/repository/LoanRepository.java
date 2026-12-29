package com.smartlibrary.auth_service.Backend.repository;


import com.smartlibrary.auth_service.Backend.entity.Loan;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.List;
import java.time.LocalDate;


@Repository
public interface LoanRepository extends JpaRepository<Loan, Long> {


    List<Loan> findByUserId(Long userId);


    List<Loan> findByStatus(String status);

    long countByStatus(String status);

    List<Loan> findByStatusAndDueDateBefore(String status, String dueDate);


}
