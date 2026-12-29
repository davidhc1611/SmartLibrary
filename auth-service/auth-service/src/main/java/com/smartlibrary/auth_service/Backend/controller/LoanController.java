package com.smartlibrary.auth_service.Backend.controller;


import com.smartlibrary.auth_service.Backend.entity.Loan;
import com.smartlibrary.auth_service.Backend.service.LoanService;


import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;


import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import jakarta.validation.Valid;
import com.smartlibrary.auth_service.Backend.dto.LoanCreateRequest;
import com.smartlibrary.auth_service.Backend.dto.LoanRejectRequest;



@RestController
@RequestMapping({"/loans", "/api/loans"})
public class LoanController {


    private final LoanService loanService;



    public LoanController(LoanService loanService){

        this.loanService = loanService;

    }



    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Loan>> getAll(){

        return ResponseEntity.ok(
                loanService.findAll()
        );

    }




    // Username del usuario autenticado (null si no hay token válido)
    private String currentUsername(){

        Authentication auth =
                SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || "anonymousUser".equals(auth.getName())) {
            return null;
        }

        return auth.getName();

    }


    @GetMapping("/my")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<List<Loan>> getMyLoans(){

        String username = currentUsername();

        if (username == null) {
            return ResponseEntity.ok(List.of());
        }

        return ResponseEntity.ok(loanService.findByUsername(username));

    }


    @RequestMapping(path="/{id}/approve", method={RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Loan> approve(@PathVariable Long id){

        Loan loan = loanService.approve(id);

        return loan == null
                ? ResponseEntity.notFound().build()
                : ResponseEntity.ok(loan);

    }


    @RequestMapping(path="/{id}/return", method={RequestMethod.PUT, RequestMethod.PATCH})
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Loan> returnLoan(@PathVariable Long id){

        Loan loan = loanService.returnBook(id);

        return loan == null
                ? ResponseEntity.notFound().build()
                : ResponseEntity.ok(loan);

    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Loan> cancel(@PathVariable Long id) {
        Loan loan = loanService.cancel(id, currentUsername());
        return loan == null ? ResponseEntity.notFound().build() : ResponseEntity.ok(loan);
    }

    @PatchMapping("/{id}/reject")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Loan> reject(@PathVariable Long id, @RequestBody(required=false) @Valid LoanRejectRequest body) {
        return ResponseEntity.ok(loanService.reject(id, body == null ? null : body.getReason()));
    }


    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Loan> getById(
            @PathVariable Long id
    ){


        Loan loan =
                loanService.findById(id);



        if(loan == null){

            return ResponseEntity.notFound().build();

        }


        return ResponseEntity.ok(loan);

    }





    @PostMapping
    @PreAuthorize("hasRole('USER')")
    public ResponseEntity<Loan> create(
            @Valid @RequestBody LoanCreateRequest request
    ){
        Loan loan = new Loan();
        loan.setBookId(request.getBookId());
        return ResponseEntity.ok(
                loanService.createForUsername(loan, currentUsername())
        );

    }




    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(
            @PathVariable Long id
    ){


        loanService.delete(id);


        return ResponseEntity.ok(
                "Préstamo eliminado"
        );

    }





    @GetMapping("/user/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Loan>> getByUser(
            @PathVariable Long userId
    ){


        return ResponseEntity.ok(
                loanService.findByUserId(userId)
        );

    }


}
