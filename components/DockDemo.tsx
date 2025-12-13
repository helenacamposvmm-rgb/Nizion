import React from "react"
import { Dock } from "./ui/dock-two"
import {
  Home,
  Search,
  Music,
  Heart,
  Settings,
  Plus,
  User
} from "lucide-react"

export function DockDemo() {
  const items = [
    { icon: Home, label: "Home", path: "/home" },
    { icon: Search, label: "Search", path: "/search" },
    { icon: Music, label: "Music", path: "/music" },
    { icon: Heart, label: "Favorites", path: "/favorites" },
    { icon: Plus, label: "Add New", path: "/add" },
    { icon: User, label: "Profile", path: "/profile" },
    { icon: Settings, label: "Settings", path: "/settings" }
  ]

  return <Dock items={items} className="h-auto w-auto" />
}