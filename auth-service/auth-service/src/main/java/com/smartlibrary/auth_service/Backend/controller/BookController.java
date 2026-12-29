package com.smartlibrary.auth_service.Backend.controller;


import com.smartlibrary.auth_service.Backend.entity.Book;
import com.smartlibrary.auth_service.Backend.service.BookService;


import org.springframework.web.bind.annotation.*;

import java.util.List;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import jakarta.validation.Valid;
import com.smartlibrary.auth_service.Backend.dto.BookRequest;



@RestController
@RequestMapping({"/books", "/api/books"})
public class BookController {



    private final BookService bookService;



    public BookController(BookService bookService){

        this.bookService = bookService;

    }




    @GetMapping
    public org.springframework.data.domain.Page<Book> getBooks(@RequestParam(required=false) String q, @RequestParam(required=false) String category,
                               @RequestParam(required=false) Boolean available, @RequestParam(defaultValue="0") int page,
                               @RequestParam(defaultValue="12") int size){
        var books = bookService.findAll().stream()
            .filter(b -> q == null || (b.getTitle()+" "+b.getAuthor()).toLowerCase().contains(q.toLowerCase()))
            .filter(b -> category == null || category.equalsIgnoreCase(b.getCategory()))
            .filter(b -> available == null || b.isAvailable() == available).toList();
        int safeSize = Math.max(1, Math.min(size, 100));
        int start = Math.min(Math.max(0,page) * safeSize, books.size());
        return new PageImpl<>(books.subList(start, Math.min(start + safeSize, books.size())), PageRequest.of(Math.max(0,page), safeSize), books.size());

    }





    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Book createBook(
            @Valid @RequestBody BookRequest request
    ){
        return bookService.save(toBook(request, null));

    }

    @GetMapping("/{id}")
    public Book getById(@PathVariable String id) {
        return bookService.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Book update(@PathVariable String id, @Valid @RequestBody BookRequest request) {
        Book book = bookService.findById(id).orElseThrow(() -> new org.springframework.web.server.ResponseStatusException(org.springframework.http.HttpStatus.NOT_FOUND));
        int totalCopies = request.totalCopies() == null ? book.getTotalCopies() : request.totalCopies();
        int availableCopies = request.availableCopies() == null ? book.getAvailableCopies() : request.availableCopies();
        if (totalCopies < book.getTotalCopies() - book.getAvailableCopies())
            throw new IllegalArgumentException("El total no puede ser menor que los ejemplares prestados");
        if (availableCopies > totalCopies) throw new IllegalArgumentException("Disponibles no puede superar el total");
        return bookService.save(toBook(request, book));
    }




    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public String deleteBook(
            @PathVariable String id
    ){

        bookService.delete(id);

        return "Libro eliminado correctamente";

    }

    private Book toBook(BookRequest request, Book current) {
        Book book = current == null ? new Book() : current;
        book.setTitle(request.title());
        book.setAuthor(request.author());
        book.setIsbn(request.isbn());
        book.setCategory(request.category());
        book.setPublisher(request.publisher());
        book.setYear(request.year());
        book.setDescription(request.description());
        book.setShelfLocation(request.shelfLocation());
        book.setCoverUrl(request.coverUrl());
        if (request.totalCopies() != null) book.setTotalCopies(request.totalCopies());
        if (request.availableCopies() != null) book.setAvailableCopies(request.availableCopies());
        return book;
    }


}
