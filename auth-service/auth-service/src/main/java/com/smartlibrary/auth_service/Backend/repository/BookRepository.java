package com.smartlibrary.auth_service.Backend.repository;


import com.smartlibrary.auth_service.Backend.entity.Book;

import org.springframework.data.mongodb.repository.MongoRepository;


public interface BookRepository extends MongoRepository<Book, String> {
    long countByActiveTrue();

}
