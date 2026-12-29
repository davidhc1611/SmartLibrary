package com.smartlibrary.auth_service.Backend.controller;

import com.smartlibrary.auth_service.Backend.entity.User;
import com.smartlibrary.auth_service.Backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserService service;

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public List<User> getAllUsers(){

        return service.getAllUsers();

    }

}
