package cz.vut.iis26.eventsis.http.category;

import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.category.CategoryService;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalCreatedDto;
import cz.vut.iis26.eventsis.http.shared.dtos.GlobalOkDto;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class CategoryController {

    private final CategoryService service;
    private final CategoryPresentationMapper mapper;

    public CategoryController(
        CategoryService service,
        CategoryPresentationMapper mapper
    ) {
        this.service = service;
        this.mapper = mapper;
    }

    @GetMapping("/categories")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getAllApprovedCategories(
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "All approved categories retrieved successfully",
            service.getAllApproved(),
            request.getRequestURI()
        );
    }

    @PostMapping("/category-requests")
    @ResponseStatus(HttpStatus.CREATED)
    public GlobalCreatedDto createCategoryTicket(
        @Valid @RequestBody CreateCategoryDto dto,
        HttpServletRequest request
    ) {
        CategoryModel model = service.createCategory(mapper.toCreateArgs(dto));

        return new GlobalCreatedDto(
            "Category created successfully",
            model,
            request.getRequestURI()
        );
    }

    @GetMapping(value = "/category-requests", params = "!status")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getMyCategories(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        HttpServletRequest request
    ) {
        List<CategoryModel> categories = service.getCategoriesByNominator(mine);

        return new GlobalOkDto(
            mine
                ? "Users categories retrieved successfully"
                : "All existing categories retrieved successfully",
            categories,
            request.getRequestURI()
        );
    }

    @GetMapping(value = "/category-requests", params = "status")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getCategoryByStatus(
        @RequestParam("status") ApprovalStatus status,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "Categories with status: '"
                + status
                + "' retrieved successfully.",
            service.getCategoriesByStatus(status),
            request.getRequestURI()
        );
    }

    @GetMapping("/category-requests/{requestId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getCategory(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        CategoryModel model = service.getCategory(requestId);

        return new GlobalOkDto(
            "Category retrieved succesfully",
            model,
            request.getRequestURI()
        );
    }

    @PostMapping("/category-requests/{requestId}/approve")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto approveCategoryTicket(
        @PathVariable("requestId") Long requestId,
        HttpServletRequest request
    ) {
        CategoryModel model = service.approveCategory(requestId);

        return new GlobalOkDto(
            "Category approved successfully",
            model,
            request.getRequestURI()
        );
    }

    @PostMapping("/category-requests/{requestId}/reject")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void rejectCategoryTicket(
        @Valid @RequestBody RejectCategoryDto dto,
        @PathVariable("requestId") Long requestId
    ) {
        service.rejectCategory(mapper.toRejectArgs(requestId, dto));
    }
}
