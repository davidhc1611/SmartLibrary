package com.smartlibrary.auth_service.Backend.service;


import com.smartlibrary.auth_service.Backend.entity.Book;
import com.smartlibrary.auth_service.Backend.repository.BookRepository;

import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;



@Service
public class BookService {



    private final BookRepository bookRepository;



    public BookService(BookRepository bookRepository){

        this.bookRepository = bookRepository;

    }




    public List<Book> findAll(){
        return bookRepository.findAll().stream().filter(Book::isActive).toList();

    }

    public Optional<Book> findById(String id) {
        return bookRepository.findById(id).filter(Book::isActive);
    }

    public long countActive() { return bookRepository.countByActiveTrue(); }




    public Book save(Book book){

        return bookRepository.save(book);

    }




    public void delete(String id){
        bookRepository.findById(id).ifPresent(book -> { book.setActive(false); bookRepository.save(book); });

    }


}
