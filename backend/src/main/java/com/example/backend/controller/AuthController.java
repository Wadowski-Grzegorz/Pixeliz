package com.example.backend.controller;

import com.example.backend.dto.LoginDTO;
import com.example.backend.dto.UserDTO;
import com.example.backend.exception.ApiExceptionResponse;
import com.example.backend.service.UserService;
import com.example.backend.service.CookieFactory;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.headers.Header;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;

import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RequestMapping("/api/auth")
@CrossOrigin(origins = "http://localhost:5173")
@RestController
@Tag(name = "Authorization")
public class AuthController {

    private final UserService userService;
    private final CookieFactory cookieFactory;

    public AuthController(UserService userService, CookieFactory cookieFactory) {
        this.userService = userService;
        this.cookieFactory = cookieFactory;
    }

    @Operation(
            summary = "Register a new user",
            description = "Creates a new user account, returns JWT token"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "User created successfully",
                    headers = {
                        @Header(
                        name = "Set-Cookie", 
                        description = "JWT token cookie",
                        schema = @Schema(type = "string")
                        )
                    }
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid input",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiExceptionResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "409",
                    description = "Credentials not unique",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiExceptionResponse.class),
                            examples = @ExampleObject(
                                    value = "{ \"status\": 409, \"error\": \"email\" }"
                            )
                    )
            )
    })
    @PostMapping("/register")
    public ResponseEntity<Void> register(@RequestBody @Valid UserDTO userDTO){
        ResponseCookie cookie = cookieFactory.createAccessTokenCookie(userService.createUser(userDTO));
        return ResponseEntity.status(HttpStatus.CREATED)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

    @Operation(
            summary = "Login to application",
            description = "Validates credentials of existing user, returns JWT token"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "Successful login",
                    headers = {
                        @Header(
                        name = "Set-Cookie", 
                        description = "JWT token cookie",
                        schema = @Schema(type = "string")
                        )
                    }
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "Invalid input",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiExceptionResponse.class)
                    )
            ),
            @ApiResponse(
                    responseCode = "401",
                    description = "Bad credentials",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiExceptionResponse.class),
                            examples = @ExampleObject(
                                    value = "{ \"status\": 401, \"error\": \"Invalid credentials\" }"
                            )
                    )
            )
    })
    @PostMapping("/login")
    public ResponseEntity<Void> login(@RequestBody @Valid LoginDTO loginDTO){
        ResponseCookie cookie = cookieFactory.createAccessTokenCookie(userService.login(loginDTO));
        return ResponseEntity.status(HttpStatus.OK)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }

    @Operation(
            summary = "Logout from application",
            description = "Invalidates the current session and removes the JWT token cookie"
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "204",
                    description = "Successful logout",
                    headers = {
                        @Header(
                        name = "Set-Cookie", 
                        description = "Empty JWT token cookie",
                        schema = @Schema(type = "string")
                        )
                    }
            )
    })
    @PostMapping("/logout")
    public ResponseEntity<Void> logout(){
        ResponseCookie cookie = cookieFactory.deleteAccessTokenCookie();
        return ResponseEntity.status(HttpStatus.NO_CONTENT)
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .build();
    }
}
