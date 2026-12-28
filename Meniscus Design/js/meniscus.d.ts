import type * as React from 'react';

export type IconName =
  | 'arrow-right' | 'arrow-up' | 'arrow-down' | 'bell' | 'bell-off' | 'bluetooth' | 'book' | 'bookmark' | 'camera'
  | 'calendar' | 'check' | 'chevron-down' | 'chevron-left' | 'chevron-right' | 'clock' | 'columns' | 'copy' | 'download' | 'file' | 'folder' | 'home' | 'image'
  | 'inbox' | 'link' | 'list' | 'mail' | 'map' | 'minus' | 'more' | 'moon' | 'music' | 'pencil' | 'plus' | 'search' | 'settings'
  | 'sun' | 'trash' | 'users' | 'volume' | 'wifi' | 'x';
export type PersonTone = 'coral' | 'blue' | 'violet' | 'teal' | 'amber' | 'pink';
type ButtonAttrs = React.ButtonHTMLAttributes<HTMLButtonElement>;

export interface ButtonProps extends ButtonAttrs {
  variant?: 'plain' | 'primary' | 'quiet' | 'bare';
  icon?: IconName;
  iconEnd?: IconName;
  state?: 'idle' | 'busy' | 'done';
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface IconButtonProps extends ButtonAttrs { icon: IconName; label: string; badge?: number; glass?: boolean; bare?: boolean; }
export declare function IconButton(props: IconButtonProps): React.ReactElement;

export interface ChipProps extends ButtonAttrs { children?: string; onRemove?: () => void; add?: boolean; }
export declare function Chip(props: ChipProps): React.ReactElement;

export type MenuItem = 'divider' | { label: string; icon?: IconName; hint?: string; danger?: boolean; disabled?: boolean; onSelect?: () => void };
export interface MenuProps { items: MenuItem[]; label?: string; className?: string; }
export declare function Menu(props: MenuProps): React.ReactElement;

/** Sizes: components are compact under a mouse and roomy under a finger. Force one with data-size="desktop" or data-size="touch" on any element. */
export interface MenuButtonProps { label: string; items: MenuItem[]; icon?: IconName; variant?: 'plain' | 'quiet' | 'bare'; align?: 'start' | 'end'; iconOnly?: boolean; className?: string; }
export declare function MenuButton(props: MenuButtonProps): React.ReactElement;

export interface ContextMenuProps extends React.HTMLAttributes<HTMLDivElement> { items: MenuItem[]; label?: string; }
export declare function ContextMenu(props: ContextMenuProps): React.ReactElement;

/** keys: a shortcut such as "Mod K". Mod is Command on a Mac and Ctrl elsewhere. */
export interface TooltipProps { label: React.ReactNode; keys?: string; side?: 'bottom' | 'top'; defaultOpen?: boolean; children: React.ReactElement; }
export declare function Tooltip(props: TooltipProps): React.ReactElement;

export interface KbdProps { keys: string; className?: string; }
export declare function Kbd(props: KbdProps): React.ReactElement;
export declare function useShortcut(keys: string | undefined, action: (event: KeyboardEvent) => void): void;

export interface SwitchProps { label: string; checked?: boolean; defaultChecked?: boolean; disabled?: boolean; onChange?: (next: boolean) => void; className?: string; }
export declare function Switch(props: SwitchProps): React.ReactElement;

export interface StepperProps { value?: number; defaultValue?: number; min?: number; max?: number; label?: string; onChange?: (next: number) => void; className?: string; }
export declare function Stepper(props: StepperProps): React.ReactElement;

export interface SliderProps { label: string; value?: number; defaultValue?: number; min?: number; max?: number; step?: number; unit?: string; onChange?: (next: number) => void; className?: string; }
export declare function Slider(props: SliderProps): React.ReactElement;

export interface LevelSliderProps { label: string; icon?: IconName; tone?: 'blue' | 'orange'; value?: number; defaultValue?: number; onChange?: (next: number) => void; className?: string; }
export declare function LevelSlider(props: LevelSliderProps): React.ReactElement;

export interface QuickToggle { label: string; icon: IconName; tone?: 'blue' | 'green' | 'orange'; on?: boolean; }
export interface QuickTogglesProps { items: QuickToggle[]; onToggle?: (item: QuickToggle, next: boolean) => void; label?: string; className?: string; }
export declare function QuickToggles(props: QuickTogglesProps): React.ReactElement;

export interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> { label: React.ReactNode; hideLabel?: boolean; mixed?: boolean; }
export declare function Checkbox(props: CheckboxProps): React.ReactElement;

export interface FieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label: React.ReactNode; error?: React.ReactNode; hint?: React.ReactNode; }
export declare function Field(props: FieldProps): React.ReactElement;

export type SelectOption = string | { value: string; label: string };
export interface SelectProps { label: string; options: SelectOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; hideLabel?: boolean; disabled?: boolean; className?: string; }
export declare function Select(props: SelectProps): React.ReactElement;

export interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> { label?: string; keys?: string; }
export declare function SearchField(props: SearchFieldProps): React.ReactElement;

export interface SettingRowProps { label: React.ReactNode; note?: React.ReactNode; children?: React.ReactNode; className?: string; }
export declare function SettingRow(props: SettingRowProps): React.ReactElement;

export interface CodeFieldProps { length?: number; value?: string; defaultValue?: string; onChange?: (code: string) => void; onComplete?: (code: string) => void; label?: string; error?: React.ReactNode; className?: string; }
export declare function CodeField(props: CodeFieldProps): React.ReactElement;

export type SegmentOption = string | { value: string; label: string; icon?: IconName };
export interface SegmentedProps { options: SegmentOption[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string; }
export declare function Segmented(props: SegmentedProps): React.ReactElement;

/** Dates are 'YYYY-MM-DD', months 'YYYY-MM'. */
export interface CalendarProps { value?: string; defaultValue?: string; month?: string; weekStart?: 0 | 1; onChange?: (date: string) => void; className?: string; }
export declare function Calendar(props: CalendarProps): React.ReactElement;

export interface NavItem { value: string; label: string; icon: IconName; count?: number; }
export interface TabBarProps { items: NavItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; action?: { icon: IconName; label: string; onClick?: () => void }; className?: string; }
export declare function TabBar(props: TabBarProps): React.ReactElement;

export interface PaginationProps { count?: number; page?: number; defaultPage?: number; onChange?: (page: number) => void; className?: string; }
export declare function Pagination(props: PaginationProps): React.ReactElement;

export interface SidebarProps { items: NavItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; label?: string; className?: string; }
export declare function Sidebar(props: SidebarProps): React.ReactElement;

export interface StepsProps { items: string[]; current?: number; className?: string; }
export declare function Steps(props: StepsProps): React.ReactElement;

export interface CardProps extends Omit<React.HTMLAttributes<HTMLElement>, 'title'> { title?: React.ReactNode; aside?: React.ReactNode; note?: React.ReactNode; }
export declare function Card(props: CardProps): React.ReactElement;

export interface ProgressProps { label: string; value: number; note?: React.ReactNode; className?: string; }
export declare function Progress(props: ProgressProps): React.ReactElement;

export interface RingProps { label: React.ReactNode; value: number; note?: React.ReactNode; className?: string; }
export declare function Ring(props: RingProps): React.ReactElement;

export interface AvatarProps { name: string; tone?: PersonTone; size?: number; className?: string; }
export declare function Avatar(props: AvatarProps): React.ReactElement;

export interface AvatarStackProps { people: string[]; max?: number; className?: string; }
export declare function AvatarStack(props: AvatarStackProps): React.ReactElement;

export interface TagProps { tone?: 'neutral' | 'positive' | 'info'; children?: React.ReactNode; className?: string; }
export declare function Tag(props: TagProps): React.ReactElement;

export interface TableColumn<Row> { key: string; label: string; align?: 'start' | 'end'; width?: string | number; sortable?: boolean; sortValue?: (row: Row) => string | number; render?: (row: Row) => React.ReactNode; }
export interface TableProps<Row = Record<string, unknown>> { columns: TableColumn<Row>[]; rows: Row[]; sortBy?: string; sortDir?: 'asc' | 'desc'; caption?: React.ReactNode; selectable?: boolean; selected?: string[]; defaultSelected?: string[]; onSelect?: (ids: string[]) => void; current?: string; onOpen?: (row: Row) => void; className?: string; }
export declare function Table<Row>(props: TableProps<Row>): React.ReactElement;

export interface AccordionProps { items: { title: React.ReactNode; body: React.ReactNode }[]; defaultOpen?: number; className?: string; }
export declare function Accordion(props: AccordionProps): React.ReactElement;

export interface SheetProps { title: React.ReactNode; note?: React.ReactNode; children?: React.ReactNode; className?: string; }
export declare function Sheet(props: SheetProps): React.ReactElement;

export interface NoticeProps { icon?: IconName; title: React.ReactNode; note?: React.ReactNode; tone?: 'blue' | 'green' | 'orange' | 'red'; className?: string; }
export declare function Notice(props: NoticeProps): React.ReactElement;

export interface ToolbarProps { title?: React.ReactNode; note?: React.ReactNode; start?: React.ReactNode; children?: React.ReactNode; end?: React.ReactNode; className?: string; }
export declare function Toolbar(props: ToolbarProps): React.ReactElement;

export interface AppShellProps { brand?: string; items: NavItem[]; value?: string; defaultValue?: string; onChange?: (value: string) => void; toolbar?: React.ReactNode; inspector?: React.ReactNode; inspectorLabel?: string; footer?: React.ReactNode; height?: number | string; children?: React.ReactNode; className?: string; }
export declare function AppShell(props: AppShellProps): React.ReactElement;

export interface DialogProps { open?: boolean; onClose?: () => void; title: React.ReactNode; note?: React.ReactNode; actions?: React.ReactNode; inline?: boolean; children?: React.ReactNode; className?: string; }
export declare function Dialog(props: DialogProps): React.ReactElement;

export interface Command { label: string; icon?: IconName; group?: string; keys?: string; onSelect?: () => void; }
export interface CommandMenuProps { open?: boolean; onClose?: () => void; items: Command[]; placeholder?: string; inline?: boolean; className?: string; }
export declare function CommandMenu(props: CommandMenuProps): React.ReactElement;

export type NightPanelProps = React.HTMLAttributes<HTMLDivElement>;
export declare function NightPanel(props: NightPanelProps): React.ReactElement;

export interface IslandProps { open?: boolean; defaultOpen?: boolean; onChange?: (open: boolean) => void; label?: string; compact?: React.ReactNode; width?: number; height?: number; children?: React.ReactNode; className?: string; }
export declare function Island(props: IslandProps): React.ReactElement;

export interface WidgetProps { title?: React.ReactNode; reading?: React.ReactNode; children?: React.ReactNode; className?: string; }
export declare function Widget(props: WidgetProps): React.ReactElement;

export interface AppTileProps extends ButtonAttrs { icon: IconName; label: string; }
export declare function AppTile(props: AppTileProps): React.ReactElement;

export interface IconProps { name: IconName; size?: number; stroke?: number; title?: string; className?: string; }
export declare function Icon(props: IconProps): React.ReactElement;
export declare const ICONS: Record<IconName, string>;
