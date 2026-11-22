package cz.vut.iis26.eventsis.http.category;

import cz.vut.iis26.eventsis.domain.category.CategoryModel;
import cz.vut.iis26.eventsis.domain.category.CategoryService;
import cz.vut.iis26.eventsis.domain.category.args.GetUserOrAllCategoriesArgs;
import cz.vut.iis26.eventsis.domain.shared.enums.ApprovalStatus;
import cz.vut.iis26.eventsis.http.category.dto.request.CreateCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.RejectCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.dto.request.UpdateCategoryRequestDto;
import cz.vut.iis26.eventsis.http.category.mapper.CategoryPresentationMapper;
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
        @Valid @RequestBody CreateCategoryRequestDto dto,
        HttpServletRequest request
    ) {
        CategoryModel model = service.createCategory(mapper.toCreateArgs(dto));

        return new GlobalCreatedDto(
            "Category created successfully",
            model,
            request.getRequestURI()
        );
    }

    @GetMapping("/category-requests")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto getUserOrAllCategories(
        @RequestParam(value = "mine", defaultValue = "true") boolean mine,
        @RequestParam(name = "status", required = false) ApprovalStatus status,
        HttpServletRequest request
    ) {
        List<CategoryModel> categories = service.getUserOrAll(
            new GetUserOrAllCategoriesArgs(mine, status)
        );

        return new GlobalOkDto(
            "Category details retrieved successfully",
            categories,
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
        @Valid @RequestBody RejectCategoryRequestDto dto,
        @PathVariable("requestId") Long requestId
    ) {
        service.rejectCategory(mapper.toRejectArgs(requestId, dto));
    }

    @PatchMapping("/categories/{categoryId}")
    @ResponseStatus(HttpStatus.OK)
    public GlobalOkDto updateCategory(
        @PathVariable("categoryId") Long categoryId,
        @Valid @RequestBody UpdateCategoryRequestDto dto,
        HttpServletRequest request
    ) {
        return new GlobalOkDto(
            "Category updated successfully",
            service.updateCategory(mapper.toUpdateArgs(categoryId, dto)),
            request.getRequestURI()
        );
    }

    @DeleteMapping("/categories/{categoryId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCategory(
        @PathVariable("categoryId") Long categoryId
    ) {
        service.deleteCategory(categoryId);
    }
}
