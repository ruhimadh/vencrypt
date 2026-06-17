"use client"
import { Sidebar, SidebarBody, SidebarContent, SidebarHeader, SidebarItem, SidebarLabel, SidebarTrigger } from "@/app/lib/ui/sidebar"
import { Button } from "@/app/lib/ui/button"
import { Separator } from "@/app/lib/ui/separator"
import { Popover, PopoverContent, PopoverTrigger } from "@/app/lib/ui/popover"
import { Avatar, AvatarFallback, AvatarImage } from "@/app/lib/ui/avatar"
import { MoreHorizontal, Settings, ChevronsLeft, ChevronsRight, Inbox, User, Search, Bell, ChevronDown, LogOut, Home, Users, File, BarChart2 } from "lucide-react"
import { ScrollArea } from "@/app/lib/ui/scroll-area"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/app/lib/ui/tooltip"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/app/lib/ui/sheet"
import { useMobile } from "@/app/lib/hooks/use-mobile"
import { useState } from "react"
import { cn } from "@/app/lib/utils"
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/app/lib/ui/dropdown-menu"
import {
    Command,
    CommandDialog,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
    CommandShortcut,
} from "@/app/lib/ui/command"
import { Progress } from "@/app/lib/ui/progress"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/app/lib/ui/card"
import { Badge } from "@/app/lib/ui/badge"
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/app/lib/ui/table"
import {
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
} from "@/app/lib/ui/tabs"
import {
    Breadcrumb,
    BreadcrumbItem,
    BreadcrumbLink,
    BreadcrumbList,
    BreadcrumbPage,
    BreadcrumbSeparator,
} from "@/app/lib/ui/breadcrumb"
import {
    Pagination,
    PaginationContent,
    PaginationItem,
} from "@/app/lib/ui/pagination"
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DialogFooter,
} from "@/app/lib/ui/dialog"
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/app/lib/ui/select"
import { Label } from "@/app/lib/ui/label"
import { Input } from "@/app/lib/ui/input"
import { Textarea } from "@/app/lib/ui/textarea"
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/app/lib/ui/chart"
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts"

export function DesignaliCreative() {
    const [isCollapsed, setIsCollapsed] = useState(false)
    const isMobile = useMobile()

    const toggleSidebar = () => {
        setIsCollapsed(!isCollapsed)
    }

    return (
        <div className="flex min-h-screen w-full flex-col bg-muted/40">
            <aside className={cn("fixed inset-y-0 left-0 z-10 flex-col border-r bg-background sm:flex transition-all duration-300", isCollapsed ? "w-16" : "w-64")}>
                <Sidebar isCollapsed={isCollapsed} className="flex-col">
                    <SidebarHeader className={cn("flex items-center justify-between p-4", isCollapsed ? "px-2" : "px-4")}>
                        <div className={cn("flex items-center gap-2", isCollapsed ? "justify-center" : "")}>
                            <img src="https://designaliv0.vercel.app/logo.svg" alt="Logo" className="h-6 w-6" />
                            <SidebarLabel className={cn("font-semibold", isCollapsed ? "hidden" : "")}>Designali</SidebarLabel>
                        </div>
                        {!isMobile && (
                            <Button variant="ghost" size="icon" onClick={toggleSidebar} className={cn(isCollapsed ? "hidden" : "flex")}>
                                <ChevronsLeft className="h-5 w-5" />
                            </Button>
                        )}
                    </SidebarHeader>
                    <SidebarBody className="flex-1">
                        <nav className="grid gap-2 p-2">
                            <SidebarItem icon={<Home className="h-5 w-5" />} isCollapsed={isCollapsed}>
                                <SidebarLabel>Dashboard</SidebarLabel>
                            </SidebarItem>
                            <SidebarItem icon={<Users className="h-5 w-5" />} isCollapsed={isCollapsed}>
                                <SidebarLabel>Customers</SidebarLabel>
                            </SidebarItem>
                            <SidebarItem icon={<File className="h-5 w-5" />} isCollapsed={isCollapsed}>
                                <SidebarLabel>Orders</SidebarLabel>
                            </SidebarItem>
                            <SidebarItem icon={<BarChart2 className="h-5 w-5" />} isCollapsed={isCollapsed}>
                                <SidebarLabel>Analytics</SidebarLabel>
                            </SidebarItem>
                        </nav>
                    </SidebarBody>
                    <SidebarContent className="border-t p-2">
                        <SidebarItem icon={<Settings className="h-5 w-5" />} isCollapsed={isCollapsed}>
                            <SidebarLabel>Settings</SidebarLabel>
                        </SidebarItem>
                    </SidebarContent>
                </Sidebar>
            </aside>
            <div className={cn("flex flex-col sm:gap-4 sm:py-4 transition-all duration-300", isCollapsed ? "sm:pl-16" : "sm:pl-64")}>
                <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b bg-background px-4 sm:static sm:h-auto sm:border-0 sm:bg-transparent sm:px-6">
                    {isMobile && (
                        <Sheet>
                            <SheetTrigger asChild>
                                <Button size="icon" variant="outline">
                                    <Home className="h-5 w-5" />
                                    <span className="sr-only">Toggle Menu</span>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="left" className="sm:max-w-xs">
                                <SheetHeader>
                                    <SheetTitle>Designali</SheetTitle>
                                </SheetHeader>
                                <nav className="grid gap-2 text-lg font-medium">
                                    <SidebarItem icon={<Home className="h-5 w-5" />} isCollapsed={false}>
                                        <SidebarLabel>Dashboard</SidebarLabel>
                                    </SidebarItem>
                                    <SidebarItem icon={<Users className="h-5 w-5" />} isCollapsed={false}>
                                        <SidebarLabel>Customers</SidebarLabel>
                                    </SidebarItem>
                                    <SidebarItem icon={<File className="h-5 w-5" />} isCollapsed={false}>
                                        <SidebarLabel>Orders</SidebarLabel>
                                    </SidebarItem>
                                    <SidebarItem icon={<BarChart2 className="h-5 w-5" />} isCollapsed={false}>
                                        <SidebarLabel>Analytics</SidebarLabel>
                                    </SidebarItem>
                                    <SidebarItem icon={<Settings className="h-5 w-5" />} isCollapsed={false}>
                                        <SidebarLabel>Settings</SidebarLabel>
                                    </SidebarItem>
                                </nav>
                            </SheetContent>
                        </Sheet>
                    )}
                    <Breadcrumb className="hidden md:flex">
                        <BreadcrumbList>
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <a href="#">Dashboard</a>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbLink asChild>
                                    <a href="#">Products</a>
                                </BreadcrumbLink>
                            </BreadcrumbItem>
                            <BreadcrumbSeparator />
                            <BreadcrumbItem>
                                <BreadcrumbPage>All Products</BreadcrumbPage>
                            </BreadcrumbItem>
                        </BreadcrumbList>
                    </Breadcrumb>
                    <div className="relative ml-auto flex-1 md:grow-0">
                        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                            type="search"
                            placeholder="Search..."
                            className="w-full rounded-lg bg-background pl-8 md:w-[200px] lg:w-[336px]"
                        />
                    </div>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button
                                variant="outline"
                                size="icon"
                                className="overflow-hidden rounded-full"
                            >
                                <Avatar>
                                    <AvatarImage src="https://github.com/shadcn.png" alt="@shadcn" />
                                    <AvatarFallback>CN</AvatarFallback>
                                </Avatar>
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                            <DropdownMenuLabel>My Account</DropdownMenuLabel>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Settings</DropdownMenuItem>
                            <DropdownMenuItem>Support</DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem>Logout</DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </header>
                <main className="grid flex-1 items-start gap-4 p-4 sm:px-6 sm:py-0 md:gap-8">
                    <Tabs defaultValue="all">
                        <div className="flex items-center">
                            <TabsList>
                                <TabsTrigger value="all">All</TabsTrigger>
                                <TabsTrigger value="active">Active</TabsTrigger>
                                <TabsTrigger value="draft">Draft</TabsTrigger>
                                <TabsTrigger value="archived" className="hidden sm:flex">
                                    Archived
                                </TabsTrigger>
                            </TabsList>
                            <div className="ml-auto flex items-center gap-2">
                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <Button variant="outline" size="sm" className="h-8 gap-1">
                                            <File className="h-3.5 w-3.5" />
                                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                                Export
                                            </span>
                                        </Button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end">
                                        <DropdownMenuLabel>Export As</DropdownMenuLabel>
                                        <DropdownMenuSeparator />
                                        <DropdownMenuItem>CSV</DropdownMenuItem>
                                        <DropdownMenuItem>JSON</DropdownMenuItem>
                                        <DropdownMenuItem>PDF</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                                <Dialog>
                                    <DialogTrigger asChild>
                                        <Button size="sm" className="h-8 gap-1">
                                            <Users className="h-3.5 w-3.5" />
                                            <span className="sr-only sm:not-sr-only sm:whitespace-nowrap">
                                                Add Product
                                            </span>
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Add New Product</DialogTitle>
                                            <DialogDescription>
                                                Fill in the details below to add a new product.
                                            </DialogDescription>
                                        </DialogHeader>
                                        <div className="grid gap-4 py-4">
                                            <div className="grid grid-cols-4 items-center gap-4">
                                                <Label htmlFor="name" className="text-right">
                                                    Name
                                                </Label>
                                                <Input id="name" value="Glimmer Lamp" className="col-span-3" />
                                            </div>
                                            <div className="grid grid-cols-4 items-center gap-4">
                                                <Label htmlFor="description" className="text-right">
                                                    Description
                                                </Label>
                                                <Textarea id="description" className="col-span-3">
                                                    A beautiful lamp to light up your room.
                                                </Textarea>
                                            </div>
                                            <div className="grid grid-cols-4 items-center gap-4">
                                                <Label htmlFor="price" className="text-right">
                                                    Price
                                                </Label>
                                                <Input id="price" type="number" value="59.99" className="col-span-3" />
                                            </div>
                                        </div>
                                        <DialogFooter>
                                            <Button type="submit">Save changes</Button>
                                        </DialogFooter>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </div>
                        <TabsContent value="all">
                            <Card>
                                <CardHeader>
                                    <CardTitle>Products</CardTitle>
                                    <CardDescription>
                                        Manage your products and view their sales performance.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead className="hidden w-[100px] sm:table-cell">
                                                    <span className="sr-only">Image</span>
                                                </TableHead>
                                                <TableHead>Name</TableHead>
                                                <TableHead>Status</TableHead>
                                                <TableHead className="hidden md:table-cell">
                                                    Price
                                                </TableHead>
                                                <TableHead className="hidden md:table-cell">
                                                    Total Sales
                                                </TableHead>
                                                <TableHead className="hidden md:table-cell">
                                                    Created at
                                                </TableHead>
                                                <TableHead>
                                                    <span className="sr-only">Actions</span>
                                                </TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            <TableRow>
                                                <TableCell className="hidden sm:table-cell">
                                                    <img
                                                        alt="Product image"
                                                        className="aspect-square rounded-md object-cover"
                                                        height="64"
                                                        src="https://generated.vusercontent.net/placeholder.svg"
                                                        width="64"
                                                    />
                                                </TableCell>
                                                <TableCell className="font-medium">
                                                    Laser Lemonade Machine
                                                </TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">Draft</Badge>
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell">
                                                    $499.99
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell">
                                                    25
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell">
                                                    2023-07-12 10:42 AM
                                                </TableCell>
                                                <TableCell>
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button
                                                                aria-haspopup="true"
                                                                size="icon"
                                                                variant="ghost"
                                                            >
                                                                <MoreHorizontal className="h-4 w-4" />
                                                                <span className="sr-only">Toggle menu</span>
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent align="end">
                                                            <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                            <DropdownMenuItem>Edit</DropdownMenuItem>
                                                            <DropdownMenuItem>Delete</DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            </TableRow>
                                        </TableBody>
                                    </Table>
                                </CardContent>
                                <CardFooter>
                                    <div className="text-xs text-muted-foreground">
                                        Showing <strong>1-10</strong> of <strong>32</strong>{" "}
                                        products
                                    </div>
                                </CardFooter>
                            </Card>
                        </TabsContent>
                    </Tabs>
                </main>
            </div>
        </div>
    )
}
