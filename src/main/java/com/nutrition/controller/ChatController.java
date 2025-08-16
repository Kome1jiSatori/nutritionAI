package com.nutrition.controller;

import com.nutrition.service.DifyService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/chat")
@RequiredArgsConstructor
public class ChatController {

    private final DifyService difyService;

    @PostMapping("/recipe")
    public String generateRecipe(String query) {
        // return difyService.recipe(query);
        return null;
    }
}
